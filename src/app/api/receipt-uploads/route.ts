import { proxyReceipt } from "@/utils/receiptProxy";
export async function POST(request: Request) { return proxyReceipt("", request); }
