import type { NotificationTemplate } from "./index.js";

const LIBRARY_NAME = "TPT Library";
const BRAND_COLOR = "#1a56db";
const HEADER_BG = "#f3f4f6";
const FOOTER_TEXT = "#6b7280";

function emailShell(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f9fafb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;padding:24px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb;">
          <tr>
            <td style="background-color:${BRAND_COLOR};padding:20px 32px;text-align:center;">
              <span style="color:#ffffff;font-size:20px;font-weight:bold;letter-spacing:0.5px;">${LIBRARY_NAME}</span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${content}
            </td>
          </tr>
          <tr>
            <td style="background-color:${HEADER_BG};padding:16px 32px;text-align:center;border-top:1px solid #e5e7eb;">
              <span style="font-size:12px;color:${FOOTER_TEXT};">This is an automated message from ${LIBRARY_NAME}. Please do not reply to this email.</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function heading(text: string): string {
  return `<h2 style="margin:0 0 16px 0;font-size:18px;color:#111827;">${text}</h2>`;
}

function body(text: string): string {
  return `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:#374151;">${text}</p>`;
}

function highlight(text: string): string {
  return `<span style="font-weight:bold;color:#111827;">${text}</span>`;
}

function buttonRow(text: string): string {
  return `<p style="margin:24px 0 0 0;text-align:center;"><span style="display:inline-block;background-color:${BRAND_COLOR};color:#ffffff;padding:12px 24px;border-radius:6px;font-size:14px;font-weight:bold;text-decoration:none;">${text}</span></p>`;
}

export function holdAvailableTemplate(
  patronName: string,
  title: string,
  branch: string,
  pickupDeadline: string
): NotificationTemplate {
  const content = `
    ${heading("Your hold is ready!")}
    ${body(`Hello ${highlight(patronName)},`)}
    ${body(`The item you requested is now available for pickup:`)}
    ${body(`${highlight(title)}`)}
    ${body(`Pickup location: ${highlight(branch)}`)}
    ${body(`Please pick up your item by ${highlight(pickupDeadline)}.`)}
    ${buttonRow("View My Account")}
  `;
  return {
    subject: `Your hold is ready for pickup — ${title}`,
    html: emailShell(content),
    text: `Hello ${patronName},\n\nYour hold is ready for pickup:\n${title}\nLocation: ${branch}\nPickup deadline: ${pickupDeadline}\n\nView My Account`,
  };
}

export function dueSoonTemplate(
  patronName: string,
  title: string,
  dueDate: string
): NotificationTemplate {
  const content = `
    ${heading("Item due soon")}
    ${body(`Hello ${highlight(patronName)},`)}
    ${body(`The following item is due soon:`)}
    ${body(`${highlight(title)}`)}
    ${body(`Due date: ${highlight(dueDate)}`)}
    ${body("Please return or renew the item to avoid late fees.")}
    ${buttonRow("Renew Item")}
  `;
  return {
    subject: `Reminder: ${title} is due soon`,
    html: emailShell(content),
    text: `Hello ${patronName},\n\nItem due soon:\n${title}\nDue date: ${dueDate}\n\nPlease return or renew to avoid late fees.`,
  };
}

export function overdueTemplate(
  patronName: string,
  title: string,
  dueDate: string,
  fineAmount: string
): NotificationTemplate {
  const content = `
    ${heading("Item overdue")}
    ${body(`Hello ${highlight(patronName)},`)}
    ${body("The following item is now overdue:")}
    ${body(`${highlight(title)}`)}
    ${body(`Original due date: ${highlight(dueDate)}`)}
    ${body(`Accrued fine: ${highlight(fineAmount)}`)}
    ${body("Please return the item as soon as possible to prevent additional charges.")}
    ${buttonRow("Return Item")}
  `;
  return {
    subject: `Overdue: ${title} — fine of ${fineAmount}`,
    html: emailShell(content),
    text: `Hello ${patronName},\n\nOverdue item:\n${title}\nDue date: ${dueDate}\nFine: ${fineAmount}\n\nPlease return the item ASAP.`,
  };
}

export function eventConfirmationTemplate(
  patronName: string,
  eventTitle: string,
  date: string,
  time: string,
  location: string
): NotificationTemplate {
  const content = `
    ${heading("Event registration confirmed")}
    ${body(`Hello ${highlight(patronName)},`)}
    ${body("You are registered for the following event:")}
    ${body(`${highlight(eventTitle)}`)}
    ${body(`Date: ${highlight(date)}`)}
    ${body(`Time: ${highlight(time)}`)}
    ${body(`Location: ${highlight(location)}`)}
    ${body("We look forward to seeing you there!")}
    ${buttonRow("View Event Details")}
  `;
  return {
    subject: `Registration confirmed: ${eventTitle}`,
    html: emailShell(content),
    text: `Hello ${patronName},\n\nYou are registered for:\n${eventTitle}\nDate: ${date}\nTime: ${time}\nLocation: ${location}`,
  };
}

export function eventReminderTemplate(
  patronName: string,
  eventTitle: string,
  date: string,
  time: string,
  location: string
): NotificationTemplate {
  const content = `
    ${heading("Upcoming event reminder")}
    ${body(`Hello ${highlight(patronName)},`)}
    ${body("This is a friendly reminder about your upcoming event:")}
    ${body(`${highlight(eventTitle)}`)}
    ${body(`Date: ${highlight(date)}`)}
    ${body(`Time: ${highlight(time)}`)}
    ${body(`Location: ${highlight(location)}`)}
    ${buttonRow("View Event Details")}
  `;
  return {
    subject: `Reminder: ${eventTitle} — ${date}`,
    html: emailShell(content),
    text: `Hello ${patronName},\n\nReminder for:\n${eventTitle}\nDate: ${date}\nTime: ${time}\nLocation: ${location}`,
  };
}

export function accountWelcomeTemplate(
  patronName: string,
  cardNumber: string
): NotificationTemplate {
  const content = `
    ${heading("Welcome to TPT Library!")}
    ${body(`Hello ${highlight(patronName)},`)}
    ${body("Your library account has been created successfully.")}
    ${body(`Your library card number: ${highlight(cardNumber)}`)}
    ${body("You can now search the catalog, place holds, and register for events.")}
    ${buttonRow("Explore the Catalog")}
  `;
  return {
    subject: `Welcome to ${LIBRARY_NAME} — your account is ready`,
    html: emailShell(content),
    text: `Hello ${patronName},\n\nWelcome to ${LIBRARY_NAME}!\nYour card number: ${cardNumber}\n\nYou can now browse the catalog, place holds, and register for events.`,
  };
}
