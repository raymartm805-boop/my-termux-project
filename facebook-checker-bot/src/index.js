import { Bot, InlineKeyboard } from "grammy";

const token = process.env.BOT_TOKEN;
if (!token) {
  console.error("Missing BOT_TOKEN environment variable.");
  process.exit(1);
}

const bot = new Bot(token);
const menu = new InlineKeyboard()
  .text("🔎 Check Facebook URL", "check")
  .row()
  .text("ℹ️ Help", "help");

const helpText = [
  "Nova Facebook Checker",
  "",
  "Features:",
  "• Facebook/fb.com URL format validation",
  "• Public URL reachability and HTTP status check",
  "• Basic redirect reporting",
  "",
  "Commands:",
  "/start - open menu",
  "/check <Facebook URL> - check a URL",
  "/help - show help",
  "",
  "Important: Facebook may block automated requests or require login. HTTP 403, 404, a timeout, or a login page does NOT prove an account is disabled, checkpointed, deleted, or recoverable. This bot cannot inspect private account status or bypass Facebook security."
].join("\n");

bot.command("start", async (ctx) => {
  await ctx.reply(
    "Welcome to Nova Facebook Checker. Choose an option or send /check followed by a Facebook URL.",
    { reply_markup: menu }
  );
});

bot.command("help", (ctx) => ctx.reply(helpText));

function isFacebookHost(host) {
  const h = host.toLowerCase().replace(/^www\./, "");
  return h === "facebook.com" || h.endsWith(".facebook.com") ||
    h === "fb.com" || h.endsWith(".fb.com");
}

async function checkUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    return "❌ Invalid URL. Include https:// and a complete Facebook address.";
  }

  if (!["http:", "https:"].includes(url.protocol) || !isFacebookHost(url.hostname)) {
    return "❌ Please provide a Facebook or fb.com URL using http:// or https://.";
  }

  try {
    const response = await fetch(url.href, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; NovaPublicLinkChecker/1.0)" }
    });

    const status = response.status;
    const location = response.headers.get("location");
    let explanation;

    if (status >= 200 && status < 300) explanation = "The public URL responded successfully.";
    else if (status >= 300 && status < 400) explanation = "The URL returned a redirect.";
    else if (status === 401 || status === 403) explanation = "Access is restricted or automated requests are blocked.";
    else if (status === 404) explanation = "The public URL returned 404 Not Found.";
    else explanation = `The public URL returned HTTP ${status}.`;

    return [
      "🔎 Facebook URL Check",
      `Host: ${url.hostname}`,
      `HTTP status: ${status}`,
      explanation,
      location ? `Redirect target: ${location}` : "",
      "",
      "⚠️ This result cannot confirm whether an account is disabled, checkpointed, deleted, or recoverable."
    ].filter(Boolean).join("\n");
  } catch (error) {
    const reason = error.name === "TimeoutError" ? "request timed out" : "network or access error";
    return `🔎 Facebook URL Check\n\nCould not verify public reachability: ${reason}.\n\nThis does not prove the account is disabled or checkpointed.`;
  }
}

bot.command("check", async (ctx) => {
  const raw = ctx.match?.trim();
  if (!raw) {
    return ctx.reply("Usage: /check https://www.facebook.com/example");
  }
  await ctx.reply(await checkUrl(raw));
});

bot.callbackQuery("check", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply("Send a Facebook link using:\n/check https://www.facebook.com/example");
});

bot.callbackQuery("help", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(helpText);
});

bot.on("message:text", async (ctx) => {
  const value = ctx.message.text.trim();
  if (/^https?:\/\//i.test(value)) {
    await ctx.reply(await checkUrl(value));
  }
});

bot.catch((error) => console.error("Telegram bot error:", error));
bot.start();
console.log("Nova Facebook Checker is running.");
