import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 },
      );
    }

    // TODO: Implement actual chat logic with comparison data
    // For now, return a mock response
    let response = "";

    if (message.toLowerCase().includes("price")) {
      response =
        "Here are the price comparisons:\n\nVendor A: $15,000\nVendor B: $12,500\nVendor C: $14,200\n\nVendor B offers the best price.";
    } else if (message.toLowerCase().includes("delivery")) {
      response =
        "Delivery timeline comparison:\n\nVendor A: 30 days\nVendor B: 45 days\nVendor C: 25 days\n\nVendor C has the fastest delivery.";
    } else if (message.toLowerCase().includes("warranty")) {
      response =
        "Warranty information:\n\nVendor A: 2 years\nVendor B: 3 years\nVendor C: 1 year\n\nVendor B offers the longest warranty period.";
    } else if (
      message.toLowerCase().includes("export") ||
      message.toLowerCase().includes("csv")
    ) {
      response =
        "To export the comparison data, I can generate a CSV file with all extracted information. Would you like me to prepare that for you?";
    } else {
      response =
        "I can help you compare vendor proposals. Try asking about:\n\n• Price comparisons\n• Delivery timelines\n• Warranty terms\n• Payment conditions\n• Export options";
    }

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 },
    );
  }
}
