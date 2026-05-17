import type {
  CommandParseResult,
  ParsedProductCommand,
} from "@/lib/types";

// ─────────────────────────────────────────────────────────────
// WhatsApp Command Parser
//
// Supported formats:
//   #new Name: Black Hoodie Price: 1499 Stock: 12 Sizes: M,L,XL Category: Hoodies Description: ...
//   #update Name: Black Hoodie Stock: 5
//   #delete Name: Black Hoodie
// ─────────────────────────────────────────────────────────────

const FIELD_PATTERN =
  /(\bName|\bPrice|\bStock|\bSizes|\bCategory|\bDescription)\s*:\s*/gi;

/**
 * Splits "Key: value Key: value" into a map.
 * Handles multi-word values by splitting on the next recognized key.
 */
function parseFields(body: string): Record<string, string> {
  const result: Record<string, string> = {};

  // Find all key positions
  const matches: Array<{ key: string; index: number }> = [];
  let match: RegExpExecArray | null;
  const re = new RegExp(FIELD_PATTERN.source, "gi");

  while ((match = re.exec(body)) !== null) {
    matches.push({ key: match[1].toLowerCase(), index: match.index + match[0].length });
  }

  for (let i = 0; i < matches.length; i++) {
    const { key, index } = matches[i];
    const end = matches[i + 1]?.index
      ? matches[i + 1].index - matches[i + 1].key.length - 2
      : body.length;
    result[key] = body.slice(index, end).trim();
  }

  return result;
}

export function parseWhatsAppCommand(
  messageBody: string,
  mediaUrls?: string[]
): CommandParseResult {
  const trimmed = messageBody.trim();

  // Detect action
  let action: ParsedProductCommand["action"];
  let rest: string;

  if (/^#new\b/i.test(trimmed)) {
    action = "new";
    rest = trimmed.replace(/^#new\s*/i, "");
  } else if (/^#update\b/i.test(trimmed)) {
    action = "update";
    rest = trimmed.replace(/^#update\s*/i, "");
  } else if (/^#delete\b/i.test(trimmed)) {
    action = "delete";
    rest = trimmed.replace(/^#delete\s*/i, "");
  } else {
    return {
      success: false,
      error: "Message does not start with a recognized command (#new, #update, #delete)",
    };
  }

  const fields = parseFields(rest);

  // Name is required for all actions
  if (!fields["name"]) {
    return { success: false, error: "Missing required field: Name" };
  }

  // For #new, price is required
  if (action === "new" && !fields["price"]) {
    return { success: false, error: "Missing required field for #new: Price" };
  }

  const command: ParsedProductCommand = {
    action,
    name: fields["name"],
    mediaUrls: mediaUrls ?? [],
  };

  if (fields["description"]) command.description = fields["description"];

  if (fields["price"]) {
    const price = parseFloat(fields["price"].replace(/[^0-9.]/g, ""));
    if (isNaN(price) || price <= 0) {
      return { success: false, error: "Invalid price value" };
    }
    command.price = price;
  }

  if (fields["stock"]) {
    const stock = parseInt(fields["stock"], 10);
    if (isNaN(stock) || stock < 0) {
      return { success: false, error: "Invalid stock value" };
    }
    command.stock = stock;
  }

  if (fields["sizes"]) {
    command.sizes = fields["sizes"]
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
  }

  if (fields["category"]) {
    command.category = fields["category"].trim();
  }

  return { success: true, command };
}
