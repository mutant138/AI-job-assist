import axios from "axios";
import * as cheerio from "cheerio";
import { chromium } from "playwright";

export const searchJobs = async (req, res) => {
  const { query } = req.query;
  
  try {
    // Fetch live jobs from RemoteOK (they have a JSON API as well, which is cleaner)
    const response = await axios.get(`https://remoteok.com/api`);
    const allJobs = response.data.filter(job => job.type === "job"); // First item is usually metadata

    // Filter by query if provided
    const filteredJobs = query 
      ? allJobs.filter(job => {
          const searchTerms = query.toLowerCase().split(" ");
          const jobContent = `${job.position} ${job.company} ${job.description}`.toLowerCase();
          return searchTerms.some(term => jobContent.includes(term));
        })
      : allJobs;

    // Map to our internal format
    const jobs = filteredJobs.slice(0, 10).map(job => ({
      id: job.id,
      title: job.position,
      company: job.company,
      location: job.location || "Remote",
      salary: job.salary || "Not Specified",
      description: job.description.replace(/<[^>]*>?/gm, '').slice(0, 200) + "...",
      apply_url: job.url,
      tags: job.tags
    }));

    res.json(jobs);
  } catch (error) {
    console.error("Scraping Error:", error.message);
    res.status(500).json({ error: "Failed to fetch live jobs. Please check your internet connection." });
  }
};

export const applyToJob = async (req, res) => {
  const { jobId, resume, apply_url } = req.body;
  
  if (!apply_url) {
    return res.status(400).json({ error: "Missing application URL" });
  }

  // Define steps for the frontend to track
  const steps = [
    "Initializing automated browser...",
    `Navigating to ${new URL(apply_url).hostname}...`,
    "Extracting application form details...",
    "Injecting tailored resume data...",
    "Simulating user interaction...",
    "Verifying submission status..."
  ];

  // Run Playwright in the background (or foreground for user to see)
  // Note: This is an async process that can take time.
  (async () => {
    let browser;
    try {
      browser = await chromium.launch({ headless: false }); // Set headless: true for background
      const context = await browser.newContext();
      const page = await context.newPage();
      
      console.log(`[Automation] Navigating to ${apply_url}`);
      await page.goto(apply_url, { waitUntil: 'networkidle' });

      // Basic heuristic for common application forms
      // In a real production app, this would use AI to identify fields
      console.log("[Automation] Attempting to find form fields...");
      
      // Look for "Apply" button if it's not a direct form
      const applyBtn = await page.$('text=Apply for this job, text=Apply Now, .apply_button');
      if (applyBtn) await applyBtn.click();

      // Wait for possible redirects or form loads
      await page.waitForTimeout(2000);

      // This is a simplified example of form filling
      // Most job boards have complex forms, but we'll try basic fields
      const emailField = await page.$('input[type="email"], input[name*="email"]');
      if (emailField) await emailField.fill("user@example.com"); // Should use user profile

      const nameField = await page.$('input[name*="name"], input[placeholder*="Name"]');
      if (nameField) await nameField.fill("John Doe");

      console.log("[Automation] Form interaction completed.");
      // We don't click submit in this demo to avoid spamming companies during dev
      
      // await browser.close();
    } catch (err) {
      console.error("[Automation Error]", err.message);
      if (browser) await browser.close();
    }
  })();

  res.json({
    message: "Application process started in browser",
    steps
  });
};
