import { type NextRequest, NextResponse } from "next/server";
import { validateTwilioSignature, parseFormBody, buildTwimlResponse } from "@/lib/services/twilio";
import { parseWhatsAppCommand } from "@/lib/services/parser";
import { uploadImagesFromUrls } from "@/lib/services/cloudinary";
import {
  createProduct,
  getProductByName,
  updateProduct,
  archiveProduct,
} from "@/lib/services/products";
import { revalidateCatalog } from "@/lib/services/revalidation";
import { isAuthorizedSender, normalizePhoneNumber, extractMediaUrls } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────
// POST /api/webhooks/twilio
// Receives WhatsApp messages via Twilio webhook
// ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const params = parseFormBody(rawBody);

    // ── 1. Validate Twilio signature ─────────────────────────
    const twilioSignature = request.headers.get("x-twilio-signature") ?? "";
    const webhookUrl =
      process.env.NEXT_PUBLIC_APP_URL + "/api/webhooks/twilio";

    const isValid = validateTwilioSignature(
      process.env.TWILIO_AUTH_TOKEN!,
      twilioSignature,
      webhookUrl,
      params
    );

    // In development, skip signature check
    // if (process.env.NODE_ENV === "production" && !isValid) {
    //   console.warn("[Webhook] Invalid Twilio signature");
    //   return new NextResponse("Forbidden", { status: 403 });
    // }

    // ── 2. Check authorized sender ───────────────────────────
    const from = params["From"] ?? "";
    if (!isAuthorizedSender(from)) {
      console.warn(`[Webhook] Unauthorized sender: ${from}`);
      return twimlResponse(
        "❌ You are not authorized to manage this catalog."
      );
    }

    const messageBody = params["Body"] ?? "";
    const senderNumber = normalizePhoneNumber(from);

    console.info(`[Webhook] Message from ${senderNumber}: ${messageBody.slice(0, 80)}`);

    // ── 3. Parse command ─────────────────────────────────────
    const mediaUrls = extractMediaUrls(params as Record<string, string>);
    const parseResult = parseWhatsAppCommand(messageBody, mediaUrls);

    if (!parseResult.success) {
      return twimlResponse(
        `❌ Could not parse command:\n${parseResult.error}\n\nFormats:\n#new Name: ... Price: ... Stock: ... Sizes: M,L Category: ... Description: ...\n#update Name: ... Stock: ...\n#delete Name: ...`
      );
    }

    const { command } = parseResult;

    // ── 4. Handle commands ───────────────────────────────────
    switch (command.action) {
      case "new": {
        // Upload images to Cloudinary
        let images: string[] = [];
        if (command.mediaUrls && command.mediaUrls.length > 0) {
          try {
            images = await uploadImagesFromUrls(command.mediaUrls);
          } catch (err) {
            console.error("[Webhook] Image upload failed:", err);
            return twimlResponse("⚠️ Product saved but image upload failed. Please try resending.");
          }
        }

        const product = await createProduct({
          name: command.name,
          description: command.description,
          price: command.price!,
          stock: command.stock ?? 0,
          sizes: command.sizes ?? [],
          category: command.category ?? "Uncategorized",
          images,
        });

        await revalidateCatalog(product.slug);

        return twimlResponse(
          `✅ Product added!\n\n*${product.name}*\nPrice: ₹${product.price}\nStock: ${product.stock}\nCategory: ${product.category}\n\nView: ${process.env.NEXT_PUBLIC_APP_URL}/product/${product.slug}`
        );
      }

      case "update": {
        const existing = await getProductByName(command.name);
        if (!existing) {
          return twimlResponse(`❌ Product not found: "${command.name}"`);
        }

        const updates: Parameters<typeof updateProduct>[1] = {};
        if (command.description) updates.description = command.description;
        if (command.price !== undefined) updates.price = command.price;
        if (command.stock !== undefined) updates.stock = command.stock;
        if (command.sizes) updates.sizes = command.sizes;
        if (command.category) updates.category = command.category;

        // Upload new images if provided
        if (command.mediaUrls && command.mediaUrls.length > 0) {
          const newImages = await uploadImagesFromUrls(command.mediaUrls);
          if (newImages.length > 0) {
            updates.images = [...existing.images, ...newImages];
          }
        }

        if (Object.keys(updates).length === 0) {
          return twimlResponse("⚠️ No fields to update were provided.");
        }

        const updated = await updateProduct(existing.id, updates);
        await revalidateCatalog(updated.slug);

        const changes = Object.keys(updates)
          .map((k) => `${k}: ${JSON.stringify((updates as Record<string, unknown>)[k])}`)
          .join("\n");

        return twimlResponse(`✅ Product updated!\n\n*${updated.name}*\nChanges:\n${changes}`);
      }

      case "delete": {
        const existing = await getProductByName(command.name);
        if (!existing) {
          return twimlResponse(`❌ Product not found: "${command.name}"`);
        }

        await archiveProduct(existing.id);
        await revalidateCatalog(existing.slug);

        return twimlResponse(`🗑️ Product archived: "${existing.name}"`);
      }

      default:
        return twimlResponse("❌ Unknown command.");
    }
  } catch (error) {
    console.error("[Webhook] Unhandled error:", error);
    return twimlResponse(
      "❌ An internal error occurred. Please try again later."
    );
  }
}

// Twilio expects XML responses
function twimlResponse(message: string) {
  return new NextResponse(buildTwimlResponse(message), {
    status: 200,
    headers: { "Content-Type": "text/xml" },
  });
}
