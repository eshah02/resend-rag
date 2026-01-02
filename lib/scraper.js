import axios from "axios";
import * as cheerio from "cheerio";

export async function scrapePage(url) {
  try {
    const { data } = await axios.get(url, { timeout: 10000 });
    const $ = cheerio.load(data);

    $("script, style, nav, footer, header").remove();

    const text = $("body").text().replace(/\s+/g, " ").trim();
    return text.slice(0, 1000); 
  } catch (err) {
    console.error("Scrape failed:", url, err.message);
    return null;
  }
}
