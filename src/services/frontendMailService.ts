export type PropertyEmailAction = 'created' | 'updated' | 'deleted';

export interface FrontendEmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const sendRawEmail = async (payload: FrontendEmailPayload): Promise<{ success: boolean; messageId?: string; message?: string }> => {
  try {
    if (!payload.to) {
      return { success: false, message: 'Recipient email is missing' };
    }

    const response = await fetch('/api/frontend-mail/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.success) {
      console.warn('⚠️ Frontend mail dispatch failed:', data?.message || response.statusText);
      return { success: false, message: data?.message || response.statusText };
    }

    return { success: true, messageId: data.messageId };
  } catch (err: any) {
    console.warn('⚠️ Frontend mail dispatch error:', err?.message || err);
    return { success: false, message: err?.message || 'Network error' };
  }
};

const tableRow = (label: string, value?: string | number | null) => {
  if (value === undefined || value === null || value === '') return '';
  return `
    <tr>
      <td style="padding: 8px 12px; border-bottom: 1px solid #eceef2; font-size: 13px; color: #6b7280; width: 38%;">${label}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #eceef2; font-size: 13px; color: #111827; font-weight: 500;">${value}</td>
    </tr>
  `;
};

const wrapEmailShell = (badge: string, heading: string, bodyHtml: string, toEmail: string) => `
  <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #ffffff; color: #111827; margin: 0; padding: 0; width: 100%;">
    <!-- Full-Width Branded Header -->
    <div style="background: #0b0b0b; color: #ffffff; padding: 28px 36px; border-bottom: 1px solid #1f2937;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="vertical-align: middle;">
            <div style="font-size: 20px; font-weight: 700; letter-spacing: -0.02em; color: #ffffff; line-height: 1.2;">SeaHomeNet</div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.62); letter-spacing: 0.08em; text-transform: uppercase; margin-top: 3px;">Global Real Estate Platform</div>
          </td>
          <td style="text-align: right; vertical-align: middle;">
            <span style="display: inline-block; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2); color: #ffffff; font-size: 11px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; padding: 6px 14px; border-radius: 999px;">
              ${badge}
            </span>
          </td>
        </tr>
      </table>
      <h1 style="margin: 22px 0 0; font-size: 24px; font-weight: 700; letter-spacing: -0.02em; color: #ffffff; line-height: 1.25;">
        ${heading}
      </h1>
    </div>

    <!-- Full-Width Body Content -->
    <div style="padding: 32px 36px; width: 100%; box-sizing: border-box;">
      ${bodyHtml}
    </div>

    <!-- Full-Width Professional Footer -->
    <div style="background: #f9fafb; border-top: 1px solid #eceef2; padding: 20px 36px;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="font-size: 12px; color: #6b7280; line-height: 1.6;">
            This is an automated notification from <strong style="color: #111827;">SeaHomeNet</strong> sent to ${toEmail}.<br />
            © ${new Date().getFullYear()} SeaHomeNet · Powered by <a href="https://www.kaishiinnovations.com/" style="color: #111827; font-weight: 600; text-decoration: none;">Kaishi Innovations</a>
          </td>
        </tr>
      </table>
    </div>
  </div>
`;

export const frontendMailService = {
  /**
   * Sends OTP verification email from the frontend after backend auth response.
   */
  async sendOtpEmail(params: { to: string; userName?: string; otp: string }) {
    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 14px; color: #111827;">Hi ${params.userName || 'there'},</p>
      <p style="margin: 0 0 18px; font-size: 14px; color: #4b5563; line-height: 1.6;">
        Use the verification code below to confirm your SeaHomeNet account. This code expires in 10 minutes.
      </p>
      <div style="background: #f9fafb; border: 1px solid #eceef2; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 18px;">
        <div style="font-size: 11px; color: #6b7280; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 6px;">Verification Code</div>
        <div style="font-size: 32px; font-weight: 700; letter-spacing: 0.22em; color: #111827;">${params.otp}</div>
      </div>
      <p style="margin: 0; font-size: 13px; color: #6b7280;">If you did not request this code, you can safely ignore this email.</p>
    `;

    return sendRawEmail({
      to: params.to,
      subject: `SeaHomeNet — Your Verification Code (${params.otp})`,
      html: wrapEmailShell('EMAIL VERIFICATION', 'Verify Your SeaHomeNet Account', bodyHtml, params.to),
      text: `Your SeaHomeNet verification code is: ${params.otp}. It expires in 10 minutes.`,
    });
  },

  /**
   * Sends Password Reset token email from the frontend after backend forgot-password response.
   */
  async sendPasswordResetEmail(params: { to: string; userName?: string; token: string }) {
    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 14px; color: #111827;">Hi ${params.userName || 'there'},</p>
      <p style="margin: 0 0 18px; font-size: 14px; color: #4b5563; line-height: 1.6;">
        We received a request to reset your SeaHomeNet password. Enter the reset code below to continue.
      </p>
      <div style="background: #f9fafb; border: 1px solid #eceef2; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 18px;">
        <div style="font-size: 11px; color: #6b7280; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 6px;">Password Reset Token</div>
        <div style="font-size: 20px; font-weight: 700; letter-spacing: 0.06em; color: #111827; word-break: break-all;">${params.token}</div>
      </div>
      <p style="margin: 0; font-size: 13px; color: #6b7280;">This token expires in 1 hour. If you did not request a password reset, please ignore this email.</p>
    `;

    return sendRawEmail({
      to: params.to,
      subject: 'SeaHomeNet — Password Reset Request',
      html: wrapEmailShell('PASSWORD RESET', 'Reset Your Password', bodyHtml, params.to),
      text: `Your SeaHomeNet password reset token is: ${params.token}`,
    });
  },

  /**
   * Sends full-detail Property Created / Updated / Deleted notification email from the frontend.
   */
  async sendPropertyNotificationEmail(params: {
    to: string;
    userName?: string;
    action: PropertyEmailAction;
    apartment: any;
  }) {
    const apt = params.apartment || {};
    const actionMeta: Record<PropertyEmailAction, { subject: string; badge: string; message: string }> = {
      created: {
        subject: `Property Published: ${apt.title || 'New Listing'} — SeaHomeNet`,
        badge: 'PROPERTY PUBLISHED',
        message: 'Your new property listing has been published on SeaHomeNet and is now live under your account.',
      },
      updated: {
        subject: `Property Updated: ${apt.title || 'Listing'} — SeaHomeNet`,
        badge: 'PROPERTY UPDATED',
        message: 'Your property listing details or status have been updated successfully on SeaHomeNet.',
      },
      deleted: {
        subject: `Property Removed: ${apt.title || 'Listing'} — SeaHomeNet`,
        badge: 'PROPERTY DELETED',
        message: 'Your property listing has been removed from your active SeaHomeNet listings.',
      },
    };

    const meta = actionMeta[params.action];
    const currency = apt.currency || 'JPY';
    const currencyPrefix = currency === 'JPY' ? '¥' : `${currency} `;
    const priceDisplay =
      apt.rent !== undefined
        ? `${currencyPrefix}${Number(apt.rent).toLocaleString()}${
            apt.listingPurpose !== 'sale' && apt.billingPeriod ? ` / ${apt.billingPeriod}` : ''
          }`
        : undefined;

    const features = [
      apt.furnished ? 'Furnished' : null,
      apt.visaFriendly ? 'Visa Friendly' : null,
      apt.petFriendly ? 'Pet Friendly' : null,
      apt.noGuarantor ? 'No Guarantor' : null,
    ].filter(Boolean);

    const availableStr = apt.availableFrom ? String(apt.availableFrom).slice(0, 10) : undefined;
    const imageCount = Array.isArray(apt.images) ? apt.images.length : 0;

    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 14px; color: #111827;">Hi ${params.userName || apt.agentName || 'User'},</p>
      <p style="margin: 0 0 20px; font-size: 14px; color: #4b5563; line-height: 1.6;">${meta.message}</p>

      <div style="background: #f9fafb; border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <div style="padding: 14px 16px; border-bottom: 1px solid #eceef2; background: #ffffff;">
          <div style="font-size: 16px; font-weight: 700; color: #111827;">${apt.title || 'Untitled Property'}</div>
          ${priceDisplay ? `<div style="font-size: 15px; font-weight: 600; color: #111827; margin-top: 4px;">${priceDisplay}</div>` : ''}
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Property ID', apt._id)}
            ${tableRow('Status', apt.status ? String(apt.status).toUpperCase() : undefined)}
            ${tableRow('Listing Purpose', apt.listingPurpose ? String(apt.listingPurpose).replace('_', ' ').toUpperCase() : undefined)}
            ${tableRow('Property Type', apt.type)}
            ${tableRow('Country', apt.countryCode)}
            ${tableRow('Region / State', apt.region)}
            ${tableRow('City / Location', apt.location)}
            ${tableRow('Street Address', apt.propertyAddress)}
            ${tableRow('Postal / ZIP Code', apt.postalCode)}
            ${tableRow('Area', apt.area !== undefined ? `${apt.area} ${apt.areaUnit || 'sqm'}` : undefined)}
            ${tableRow('Layout', apt.layout)}
            ${tableRow('Bedrooms', apt.bedrooms)}
            ${tableRow('Bathrooms', apt.bathrooms)}
            ${tableRow('Max Guests', apt.maxGuests)}
            ${tableRow('Available From', availableStr)}
            ${tableRow('Security Deposit', Number(apt.deposit || 0) > 0 ? `${currencyPrefix}${Number(apt.deposit).toLocaleString()}` : undefined)}
            ${tableRow('Key Money', Number(apt.keyMoney || 0) > 0 ? `${currencyPrefix}${Number(apt.keyMoney).toLocaleString()}` : undefined)}
            ${tableRow('Maintenance Fee', Number(apt.maintenanceFee || 0) > 0 ? `${currencyPrefix}${Number(apt.maintenanceFee).toLocaleString()}` : undefined)}
            ${tableRow('Nearest Station', apt.nearestStation)}
            ${tableRow('Road Access', apt.roadAccess)}
            ${tableRow('Features & Amenities', features.length > 0 ? features.join(', ') : 'None')}
            ${tableRow('Photos', `${imageCount} photo(s)`)}
            ${tableRow('Contact Email', apt.contactEmail || params.to)}
            ${tableRow('Contact Phone', apt.contactPhone)}
          </tbody>
        </table>
      </div>

      ${
        apt.description
          ? `<div style="margin-bottom: 14px;">
              <div style="font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px;">Description</div>
              <p style="margin: 0; font-size: 13.5px; color: #374151; line-height: 1.6;">${apt.description}</p>
            </div>`
          : ''
      }
      ${
        apt.additionalDetails
          ? `<div style="margin-bottom: 14px;">
              <div style="font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px;">Additional Notes</div>
              <p style="margin: 0; font-size: 13.5px; color: #374151; line-height: 1.6;">${apt.additionalDetails}</p>
            </div>`
          : ''
      }
      ${
        apt.googleMapsUrl
          ? `<div style="margin-bottom: 14px;">
              <a href="${apt.googleMapsUrl}" style="display: inline-block; padding: 10px 16px; background: #111827; color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 13px; font-weight: 600;">View Location on Google Maps</a>
            </div>`
          : ''
      }
    `;

    return sendRawEmail({
      to: params.to,
      subject: meta.subject,
      html: wrapEmailShell(meta.badge, 'SeaHomeNet Property Notification', bodyHtml, params.to),
    });
  },

  async sendPropertyRequestBroadcastEmail(
    companyEmails: string[],
    request: Record<string, any>
  ): Promise<{ sent: number; failed: number }> {
    const uniqueEmails = Array.from(
      new Set((companyEmails || []).map((e) => String(e || '').trim().toLowerCase()).filter((e) => e.includes('@')))
    );
    if (uniqueEmails.length === 0) return { sent: 0, failed: 0 };

    const location = [request.prefecture, request.city].filter(Boolean).join(', ');
    const safeLink = (url?: string) => {
      const u = String(url || '').trim();
      if (!u) return '';
      const href = /^https?:\/\//i.test(u) ? u : `https://${u}`;
      return `<a href="${href}" style="color: #111827; text-decoration: underline; word-break: break-all;">${u}</a>`;
    };

    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
        A new customer housing request has been submitted on <strong>SeaHomeNet</strong>. Review the full details below or open your Company Dashboard under <strong>Property Requests</strong> to respond or ignore.
      </p>
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Customer Name', request.customerName)}
            ${tableRow('Customer Email', request.customerEmail)}
            ${tableRow('Country', request.country)}
            ${tableRow('Prefecture & City', location)}
            ${tableRow('Near Stations', request.stationName)}
            ${tableRow('Visa Type', request.visaType)}
            ${tableRow('School Name', request.schoolName)}
            ${tableRow('School Location', request.schoolLocation)}
            ${tableRow('Work Place Name', request.workplaceName)}
            ${tableRow('Work Place Location', request.workplaceLocation)}
            ${tableRow('Average Rent', request.rentBudget)}
            ${tableRow('Max Initial Cost', request.initialCost)}
            ${tableRow('How Many Persons', request.numberOfPersons)}
            ${tableRow('Relation', request.relation)}
            ${tableRow('Moving Date', request.moveInDate)}
            ${tableRow('Local Emergency Contact', request.hasJapaneseEmergencyContact ? String(request.hasJapaneseEmergencyContact).toUpperCase() : '')}
            ${tableRow('Customer SNS Link', safeLink(request.customerSnsLink))}
            ${tableRow('Customer SNS Group Link', safeLink(request.customerSnsGroupLink))}
          </tbody>
        </table>
      </div>
    `;

    const subject = `New Property Request from ${request.customerName || 'Customer'}${location ? ` — ${location}` : ''}`;

    const results = await Promise.allSettled(
      uniqueEmails.map((email) =>
        sendRawEmail({
          to: email,
          subject,
          html: wrapEmailShell('NEW REQUEST', 'New Customer Property Request', bodyHtml, email),
        })
      )
    );

    const sent = results.filter((r) => r.status === 'fulfilled' && r.value.success).length;
    return { sent, failed: uniqueEmails.length - sent };
  },

  async sendPropertyRequestSubmittedUserEmail(
    toEmail: string,
    request: Record<string, any>
  ): Promise<{ success: boolean; messageId?: string; message?: string }> {
    const email = String(toEmail || '').trim();
    if (!email || !email.includes('@')) {
      return { success: false, message: 'Recipient email is missing' };
    }

    const location = [request.prefecture, request.city].filter(Boolean).join(', ');
    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
        Hello <strong>${request.customerName || 'Customer'}</strong>,<br />
        Your housing property request has been <strong>submitted successfully</strong> on <strong>SeaHomeNet</strong> and sent to our partner companies.
      </p>
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Status', 'SUBMITTED')}
            ${tableRow('Country', request.country)}
            ${tableRow('Prefecture & City', location)}
            ${tableRow('Near Stations', request.stationName)}
            ${tableRow('Visa Type', request.visaType)}
            ${tableRow('Average Rent', request.rentBudget)}
            ${tableRow('Max Initial Cost', request.initialCost)}
            ${tableRow('How Many Persons', request.numberOfPersons)}
            ${tableRow('Relation', request.relation)}
            ${tableRow('Moving Date', request.moveInDate)}
            ${tableRow('Local Emergency Contact', request.hasJapaneseEmergencyContact ? String(request.hasJapaneseEmergencyContact).toUpperCase() : '')}
            ${tableRow('Customer SNS Number / Link', request.customerSnsLink)}
            ${tableRow('Customer SNS Group Number / Link', request.customerSnsGroupLink)}
          </tbody>
        </table>
      </div>
      <p style="margin: 0; font-size: 13px; color: #6b7280; line-height: 1.6;">
        You can view or cancel this request anytime from your SeaHomeNet Dashboard under <strong>Property Requests</strong>.
      </p>
    `;

    return sendRawEmail({
      to: email,
      subject: `Property Request Submitted${location ? ` — ${location}` : ''} | SeaHomeNet`,
      html: wrapEmailShell('REQUEST RECEIVED', 'Your Property Request Has Been Submitted', bodyHtml, email),
    });
  },

  async sendPropertyRequestCancelledEmail(
    toEmail: string,
    request: Record<string, any>
  ): Promise<{ success: boolean; messageId?: string; message?: string }> {
    const email = String(toEmail || '').trim();
    if (!email || !email.includes('@')) {
      return { success: false, message: 'Recipient email is missing' };
    }

    const location = [request.prefecture, request.city].filter(Boolean).join(', ');
    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
        Hello <strong>${request.customerName || 'Customer'}</strong>,<br />
        Your housing property request on <strong>SeaHomeNet</strong> has been <strong>cancelled</strong> and removed from all partner companies.
      </p>
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Status', 'CANCELLED')}
            ${tableRow('Country', request.country)}
            ${tableRow('Prefecture & City', location)}
            ${tableRow('Average Rent', request.rentBudget)}
            ${tableRow('Max Initial Cost', request.initialCost)}
            ${tableRow('Moving Date', request.moveInDate)}
            ${tableRow('Visa Type', request.visaType)}
          </tbody>
        </table>
      </div>
      <p style="margin: 0; font-size: 13px; color: #6b7280; line-height: 1.6;">
        You can submit a new property request anytime from SeaHomeNet.
      </p>
    `;

    return sendRawEmail({
      to: email,
      subject: `Property Request Cancelled${location ? ` — ${location}` : ''} | SeaHomeNet`,
      html: wrapEmailShell('CANCELLED', 'Your Property Request Was Cancelled', bodyHtml, email),
    });
  },

  async sendPropertyRequestIgnoredEmails(params: {
    companyName: string;
    companyEmail?: string;
    userEmail?: string;
    request: Record<string, any>;
  }): Promise<void> {
    const { companyName, companyEmail, userEmail, request } = params;
    const safeCompanyName = companyName || 'A Partner Company';
    const location = [request.prefecture, request.city].filter(Boolean).join(', ');

    const detailsTable = `
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Company', safeCompanyName)}
            ${tableRow('Customer Name', request.customerName)}
            ${tableRow('Country', request.country)}
            ${tableRow('Prefecture & City', location)}
            ${tableRow('Average Rent', request.rentBudget)}
            ${tableRow('Max Initial Cost', request.initialCost)}
            ${tableRow('Moving Date', request.moveInDate)}
            ${tableRow('Visa Type', request.visaType)}
          </tbody>
        </table>
      </div>
    `;

    const jobs: Promise<any>[] = [];

    if (companyEmail && companyEmail.includes('@')) {
      const companyBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello <strong>${safeCompanyName}</strong>,<br />
          You have marked the following customer property request as <strong>Ignored</strong>. It has been moved to your <strong>Ignored</strong> tab and can be restored anytime from your Company Dashboard.
        </p>
        ${detailsTable}
      `;
      jobs.push(
        sendRawEmail({
          to: companyEmail,
          subject: `Property Request Ignored — ${request.customerName || 'Customer'} | SeaHomeNet`,
          html: wrapEmailShell('IGNORED', 'You Ignored a Property Request', companyBody, companyEmail),
        })
      );
    }

    if (userEmail && userEmail.includes('@') && userEmail !== 'anonymous@seahome.net') {
      const userBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello <strong>${request.customerName || 'Customer'}</strong>,<br />
          <strong>${safeCompanyName}</strong> has chosen to ignore/pass on your property request. Don't worry — your request remains active for all other partner companies on <strong>SeaHomeNet</strong>.
        </p>
        ${detailsTable}
      `;
      jobs.push(
        sendRawEmail({
          to: userEmail,
          subject: `Update on Your Property Request — ${safeCompanyName} | SeaHomeNet`,
          html: wrapEmailShell('REQUEST UPDATE', `${safeCompanyName} Ignored Your Request`, userBody, userEmail),
        })
      );
    }

    if (jobs.length > 0) {
      await Promise.allSettled(jobs);
    }
  },

  async sendPropertyRequestAcceptedEmails(params: {
    companyName: string;
    companyEmail?: string;
    userEmail?: string;
    request: Record<string, any>;
  }): Promise<void> {
    const { companyName, companyEmail, userEmail, request } = params;
    const safeCompanyName = companyName || 'A Partner Company';
    const location = [request.prefecture, request.city].filter(Boolean).join(', ');

    const detailsTable = `
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Accepted By', safeCompanyName)}
            ${tableRow('Company Email', companyEmail)}
            ${tableRow('Customer Name', request.customerName)}
            ${tableRow('Customer Email', request.customerEmail)}
            ${tableRow('Country', request.country)}
            ${tableRow('Prefecture & City', location)}
            ${tableRow('Average Rent', request.rentBudget)}
            ${tableRow('Max Initial Cost', request.initialCost)}
            ${tableRow('Moving Date', request.moveInDate)}
            ${tableRow('Visa Type', request.visaType)}
            ${tableRow('Customer SNS Number / Link', request.customerSnsLink)}
            ${tableRow('Customer SNS Group Number / Link', request.customerSnsGroupLink)}
          </tbody>
        </table>
      </div>
    `;

    const jobs: Promise<any>[] = [];

    if (companyEmail && companyEmail.includes('@')) {
      const companyBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello <strong>${safeCompanyName}</strong>,<br />
          You have <strong>accepted</strong> the property request from <strong>${request.customerName || 'Customer'}</strong>. Please reach out to the customer using their SNS details or email below.
        </p>
        ${detailsTable}
      `;
      jobs.push(
        sendRawEmail({
          to: companyEmail,
          subject: `Property Request Accepted — ${request.customerName || 'Customer'} | SeaHomeNet`,
          html: wrapEmailShell('ACCEPTED', 'You Accepted a Property Request', companyBody, companyEmail),
        })
      );
    }

    if (userEmail && userEmail.includes('@') && userEmail !== 'anonymous@seahome.net') {
      const userBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello <strong>${request.customerName || 'Customer'}</strong>,<br />
          Great news! <strong>${safeCompanyName}</strong> has <strong>accepted</strong> your property request on <strong>SeaHomeNet</strong> and will contact you shortly with matching properties.
        </p>
        ${detailsTable}
      `;
      jobs.push(
        sendRawEmail({
          to: userEmail,
          subject: `Your Property Request Was Accepted by ${safeCompanyName} | SeaHomeNet`,
          html: wrapEmailShell('REQUEST ACCEPTED', `${safeCompanyName} Accepted Your Request`, userBody, userEmail),
        })
      );
    }

    if (jobs.length > 0) {
      await Promise.allSettled(jobs);
    }
  },

  async sendApplicationSubmittedEmails(params: {
    userName: string;
    userEmail?: string;
    companyName: string;
    companyEmail?: string;
    subAgentEmail?: string;
    apartmentTitle: string;
    apartmentLocation?: string;
    rent?: number;
    currency?: string;
    listingPurpose?: string;
    unitNumber?: string;
    moveInDate?: string;
    phone?: string;
  }): Promise<void> {
    const cur = params.currency || 'JPY';
    const prefix = cur === 'JPY' ? '¥' : `${cur} `;
    const priceText = params.rent !== undefined ? `${prefix}${Number(params.rent).toLocaleString()}${params.listingPurpose !== 'sale' ? ' / month' : ''}` : '';
    const roomLabel = params.unitNumber ? ` (Room ${params.unitNumber})` : '';
    const fullTitle = `${params.apartmentTitle || 'Property'}${roomLabel}`;

    const detailsTable = `
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Property', fullTitle)}
            ${tableRow('Location', params.apartmentLocation)}
            ${tableRow('Price', priceText)}
            ${tableRow('Applicant Name', params.userName)}
            ${tableRow('Applicant Email', params.userEmail)}
            ${tableRow('Applicant Phone', params.phone)}
            ${tableRow('Desired Move-In Date', params.moveInDate)}
            ${tableRow('Company', params.companyName)}
          </tbody>
        </table>
      </div>
    `;

    const jobs: Promise<any>[] = [];

    if (params.userEmail && params.userEmail.includes('@')) {
      const userBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello <strong>${params.userName || 'Applicant'}</strong>,<br />
          Your application for <strong>${fullTitle}</strong> has been <strong>submitted successfully</strong> to <strong>${params.companyName || 'the property company'}</strong>. You can view or cancel it anytime from your User Dashboard under <strong>Applied Properties</strong>.
        </p>
        ${detailsTable}
      `;
      jobs.push(
        sendRawEmail({
          to: params.userEmail,
          subject: `Application Submitted — ${fullTitle} | SeaHomeNet`,
          html: wrapEmailShell('APPLICATION SUBMITTED', 'Your Property Application Was Received', userBody, params.userEmail),
        })
      );
    }

    const companySideEmails = Array.from(
      new Set([params.companyEmail, params.subAgentEmail].map((e) => String(e || '').trim().toLowerCase()).filter((e) => e.includes('@') && e !== String(params.userEmail || '').trim().toLowerCase()))
    );
    for (const targetEmail of companySideEmails) {
      const companyBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello <strong>${params.companyName || 'Partner Company'}</strong>,<br />
          <strong>${params.userName || 'A user'}</strong> has submitted a new application for <strong>${fullTitle}</strong>. Open your Company Dashboard under <strong>Applied Properties</strong> to view full applicant details.
        </p>
        ${detailsTable}
      `;
      jobs.push(
        sendRawEmail({
          to: targetEmail,
          subject: `New Application for ${fullTitle} — ${params.userName || 'Applicant'} | SeaHomeNet`,
          html: wrapEmailShell('NEW APPLICATION', 'New Property Application Received', companyBody, targetEmail),
        })
      );
    }

    if (jobs.length > 0) await Promise.allSettled(jobs);
  },

  async sendApplicationCancelledEmails(params: {
    userName: string;
    userEmail?: string;
    companyName: string;
    companyEmail?: string;
    subAgentEmail?: string;
    apartmentTitle: string;
    apartmentLocation?: string;
    unitNumber?: string;
  }): Promise<void> {
    const roomLabel = params.unitNumber ? ` (Room ${params.unitNumber})` : '';
    const fullTitle = `${params.apartmentTitle || 'Property'}${roomLabel}`;

    const detailsTable = `
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Status', 'CANCELLED BY USER')}
            ${tableRow('Property', fullTitle)}
            ${tableRow('Location', params.apartmentLocation)}
            ${tableRow('Applicant Name', params.userName)}
            ${tableRow('Applicant Email', params.userEmail)}
            ${tableRow('Company', params.companyName)}
          </tbody>
        </table>
      </div>
    `;

    const jobs: Promise<any>[] = [];

    if (params.userEmail && params.userEmail.includes('@')) {
      const userBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello <strong>${params.userName || 'Applicant'}</strong>,<br />
          Your application for <strong>${fullTitle}</strong> has been <strong>cancelled</strong> and removed from both your dashboard and <strong>${params.companyName || 'the company'}</strong>.
        </p>
        ${detailsTable}
      `;
      jobs.push(
        sendRawEmail({
          to: params.userEmail,
          subject: `Application Cancelled — ${fullTitle} | SeaHomeNet`,
          html: wrapEmailShell('CANCELLED', 'Your Application Was Cancelled', userBody, params.userEmail),
        })
      );
    }

    const cancelCompanyEmails = Array.from(
      new Set([params.companyEmail, params.subAgentEmail].map((e) => String(e || '').trim().toLowerCase()).filter((e) => e.includes('@') && e !== String(params.userEmail || '').trim().toLowerCase()))
    );
    for (const targetEmail of cancelCompanyEmails) {
      const companyBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello <strong>${params.companyName || 'Partner Company'}</strong>,<br />
          <strong>${params.userName || 'The applicant'}</strong> has <strong>cancelled</strong> their application for <strong>${fullTitle}</strong>. It has been removed from your Applied Properties list.
        </p>
        ${detailsTable}
      `;
      jobs.push(
        sendRawEmail({
          to: targetEmail,
          subject: `Application Cancelled for ${fullTitle} — ${params.userName || 'Applicant'} | SeaHomeNet`,
          html: wrapEmailShell('CANCELLED', 'Property Application Cancelled', companyBody, targetEmail),
        })
      );
    }

    if (jobs.length > 0) await Promise.allSettled(jobs);
  },

  async sendTrackingStageUpdatedEmail(params: {
    userName: string;
    userEmail?: string;
    subAgentEmail?: string;
    companyName: string;
    apartmentTitle: string;
    apartmentLocation?: string;
    unitNumber?: string;
    applicationId?: string;
    trackingId?: string;
    orderId?: string;
    trackingStage: string;
    stageLabel: string;
    stageNumber: number;
    totalStages: number;
    movingDate?: string;
    contractStartDate?: string;
    reviewNotes?: string;
  }): Promise<void> {
    if (!params.userEmail || !params.userEmail.includes('@')) return;

    const roomLabel = params.unitNumber ? ` (Room ${params.unitNumber})` : '';
    const fullTitle = `${params.apartmentTitle || 'Property'}${roomLabel}`;
    const progressPct = Math.round((params.stageNumber / Math.max(1, params.totalStages)) * 100);

    const stageList = [
      { key: 'application_taken', label: 'Application Taken' },
      { key: 'management_company_examination', label: 'Management Company Under Examination' },
      { key: 'management_company_pass', label: 'Management Company Passed' },
      { key: 'guarantee_company_examination', label: 'Guarantee Company Under Examination' },
      { key: 'guarantee_company_pass', label: 'Guarantee Company Passed' },
      { key: 'moving_date_set', label: 'Moving Date Set' },
      { key: 'contract_started', label: 'Contract Started' },
      { key: 'completed', label: 'Completed' },
    ];

    const stageRowsHtml = stageList
      .map((s, idx) => {
        const isDone = idx + 1 < params.stageNumber;
        const isCurr = idx + 1 === params.stageNumber;
        const badgeBg = isCurr ? '#0b0b0b' : isDone ? '#dcfce7' : '#f4f4f5';
        const badgeColor = isCurr ? '#ffffff' : isDone ? '#166534' : '#71717a';
        const badgeText = isCurr ? 'CURRENT' : isDone ? 'DONE' : `STEP 0${idx + 1}`;
        return `
          <tr>
            <td style="padding: 8px 14px; border-bottom: 1px solid #f0f0f0; font-size: 13px; font-weight: ${isCurr || isDone ? 700 : 400}; color: ${isCurr ? '#0b0b0b' : isDone ? '#111827' : '#71717a'};">
              ${idx + 1}. ${s.label}
            </td>
            <td style="padding: 8px 14px; border-bottom: 1px solid #f0f0f0; text-align: right;">
              <span style="display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 10px; font-weight: 700; letter-spacing: 0.05em; background: ${badgeBg}; color: ${badgeColor};">
                ${badgeText}
              </span>
            </td>
          </tr>
        `;
      })
      .join('');

    const detailsTable = `
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Property', fullTitle)}
            ${tableRow('Location', params.apartmentLocation)}
            ${tableRow('Company', params.companyName)}
            ${tableRow('Current Stage', `Stage ${params.stageNumber} of ${params.totalStages} — ${params.stageLabel} (${progressPct}%)`)}
            ${tableRow('Application ID', params.applicationId)}
            ${tableRow('Tracking ID', params.trackingId)}
            ${tableRow('Order ID', params.orderId)}
            ${tableRow('Moving Date', params.movingDate)}
            ${tableRow('Contract Start Date', params.contractStartDate)}
            ${tableRow('Company Note', params.reviewNotes)}
          </tbody>
        </table>
      </div>
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <div style="background: #fafafa; padding: 10px 14px; border-bottom: 1px solid #eceef2; font-size: 11px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: #52525b;">
          Application Progress Journey (${progressPct}% Complete)
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>${stageRowsHtml}</tbody>
        </table>
      </div>
    `;

    const userBody = `
      <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
        Hello <strong>${params.userName || 'Applicant'}</strong>,<br />
        <strong>${params.companyName || 'The property company'}</strong> has updated the tracking status of your application for <strong>${fullTitle}</strong> to <strong>Stage ${params.stageNumber}: ${params.stageLabel}</strong>.
      </p>
      ${detailsTable}
      <p style="margin: 0; font-size: 13px; color: #6b7280;">
        You can view your live interactive journey map anytime in your User Dashboard under <strong>Applied Properties → Track Application</strong>.
      </p>
    `;

    await sendRawEmail({
      to: params.userEmail,
      subject: `Tracking Update (${params.stageLabel}) — ${fullTitle} | SeaHomeNet`,
      html: wrapEmailShell(
        `STAGE ${params.stageNumber} OF ${params.totalStages}`,
        `Application Status: ${params.stageLabel}`,
        userBody,
        params.userEmail
      ),
    });

    if (params.subAgentEmail && params.subAgentEmail.includes('@') && params.subAgentEmail.toLowerCase() !== String(params.userEmail || '').toLowerCase()) {
      const subAgentBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello,<br />
          The tracking status of an application for your property <strong>${fullTitle}</strong> (Applicant: <strong>${params.userName || 'Applicant'}</strong>) was updated to <strong>Stage ${params.stageNumber}: ${params.stageLabel}</strong>.
        </p>
        ${detailsTable}
      `;
      await sendRawEmail({
        to: params.subAgentEmail,
        subject: `Tracking Update (${params.stageLabel}) — ${fullTitle} | SeaHomeNet`,
        html: wrapEmailShell(`STAGE ${params.stageNumber} OF ${params.totalStages}`, `Application Status: ${params.stageLabel}`, subAgentBody, params.subAgentEmail),
      });
    }
  },

  async sendVisitRequestLifecycleEmails(params: {
    event: 'created' | 'confirmed' | 'completed' | 'updated' | 'cancelled' | 'deleted';
    visitId?: string;
    propertyTitle: string;
    propertyLocation?: string;
    preferredDate?: string;
    preferredTime?: string;
    additionalNotes?: string;
    country?: string;
    userName: string;
    userEmail?: string;
    userPhone?: string;
    companyName: string;
    companyEmail?: string;
    subAgentEmail?: string;
    actedBy?: 'user' | 'company';
  }): Promise<void> {
    const labels: Record<typeof params.event, { eyebrow: string; title: string; subject: string; summary: string }> = {
      created: {
        eyebrow: 'VISIT REQUESTED',
        title: 'Property Visit Request Submitted',
        subject: `Visit Request Submitted — ${params.propertyTitle} | SeaHomeNet`,
        summary: 'A new property visit request has been submitted.',
      },
      confirmed: {
        eyebrow: 'VISIT CONFIRMED',
        title: 'Property Visit Confirmed',
        subject: `Visit Confirmed — ${params.propertyTitle} | SeaHomeNet`,
        summary: 'Your property visit appointment has been confirmed.',
      },
      completed: {
        eyebrow: 'VISIT COMPLETED',
        title: 'Property Visit Completed',
        subject: `Visit Completed — ${params.propertyTitle} | SeaHomeNet`,
        summary: 'This property visit has been marked as completed.',
      },
      updated: {
        eyebrow: 'SCHEDULE UPDATED',
        title: 'Visit Schedule Updated',
        subject: `Visit Schedule Updated — ${params.propertyTitle} | SeaHomeNet`,
        summary: 'The preferred date, time, or details for this property visit have been updated.',
      },
      cancelled: {
        eyebrow: 'VISIT CANCELLED',
        title: 'Property Visit Cancelled',
        subject: `Visit Cancelled — ${params.propertyTitle} | SeaHomeNet`,
        summary: 'This property visit request has been cancelled.',
      },
      deleted: {
        eyebrow: 'VISIT REMOVED',
        title: 'Property Visit Request Deleted',
        subject: `Visit Request Deleted — ${params.propertyTitle} | SeaHomeNet`,
        summary: 'This property visit request has been removed.',
      },
    };

    const meta = labels[params.event];
    const detailsTable = `
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Visit ID', params.visitId)}
            ${tableRow('Property', params.propertyTitle)}
            ${tableRow('Location', params.propertyLocation)}
            ${tableRow('Preferred Date', params.preferredDate)}
            ${tableRow('Preferred Time', params.preferredTime)}
            ${tableRow('Visitor Name', params.userName)}
            ${tableRow('Visitor Email', params.userEmail)}
            ${tableRow('Visitor Phone', params.userPhone)}
            ${tableRow('Country', params.country)}
            ${tableRow('Company', params.companyName)}
            ${tableRow('Notes', params.additionalNotes)}
          </tbody>
        </table>
      </div>
    `;

    const jobs: Promise<any>[] = [];

    if (params.userEmail && params.userEmail.includes('@')) {
      const userBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello <strong>${params.userName || 'Visitor'}</strong>,<br />
          ${meta.summary} (${params.propertyTitle || 'Property'})
        </p>
        ${detailsTable}
      `;
      jobs.push(
        sendRawEmail({
          to: params.userEmail,
          subject: meta.subject,
          html: wrapEmailShell(meta.eyebrow, meta.title, userBody, params.userEmail),
        })
      );
    }

    const visitCompanyEmails = Array.from(
      new Set([params.companyEmail, params.subAgentEmail].map((e) => String(e || '').trim().toLowerCase()).filter((e) => e.includes('@') && e !== String(params.userEmail || '').trim().toLowerCase()))
    );
    for (const targetEmail of visitCompanyEmails) {
      const companyBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello <strong>${params.companyName || 'Partner Company'}</strong>,<br />
          ${meta.summary} (${params.propertyTitle || 'Property'} — Visitor: <strong>${params.userName || 'User'}</strong>)
        </p>
        ${detailsTable}
      `;
      jobs.push(
        sendRawEmail({
          to: targetEmail,
          subject: meta.subject,
          html: wrapEmailShell(meta.eyebrow, meta.title, companyBody, targetEmail),
        })
      );
    }

    if (jobs.length > 0) await Promise.allSettled(jobs);
  },

  async sendApplicationStatusEmail(params: {
    status: 'approved' | 'rejected';
    userName: string;
    userEmail?: string;
    subAgentEmail?: string;
    companyName: string;
    apartmentTitle: string;
    apartmentLocation?: string;
    unitNumber?: string;
    rent?: number;
    currency?: string;
    listingPurpose?: string;
    applicationId?: string;
    trackingId?: string;
    orderId?: string;
  }): Promise<void> {
    if (!params.userEmail || !params.userEmail.includes('@')) return;

    const isApproved = params.status === 'approved';
    const cur = params.currency || 'JPY';
    const prefix = cur === 'JPY' ? '¥' : `${cur} `;
    const priceText = params.rent !== undefined ? `${prefix}${Number(params.rent).toLocaleString()}${params.listingPurpose !== 'sale' ? ' / month' : ''}` : '';
    const roomLabel = params.unitNumber ? ` (Room ${params.unitNumber})` : '';
    const fullTitle = `${params.apartmentTitle || 'Property'}${roomLabel}`;

    const detailsTable = `
      <div style="border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin-bottom: 18px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Property', fullTitle)}
            ${tableRow('Location', params.apartmentLocation)}
            ${tableRow('Price', priceText)}
            ${tableRow('Company', params.companyName)}
            ${tableRow('Status', isApproved ? 'APPROVED' : 'REJECTED')}
            ${tableRow('Application ID', params.applicationId)}
            ${tableRow('Tracking ID', params.trackingId)}
            ${tableRow('Order ID', params.orderId)}
          </tbody>
        </table>
      </div>
    `;

    const userBody = `
      <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
        Hello <strong>${params.userName || 'Applicant'}</strong>,<br />
        ${
          isApproved
            ? `Congratulations! <strong>${params.companyName || 'The property company'}</strong> has <strong>approved</strong> your application for <strong>${fullTitle}</strong>. You can track the next stages in your User Dashboard under <strong>Applied Properties</strong>.`
            : `<strong>${params.companyName || 'The property company'}</strong> has updated your application for <strong>${fullTitle}</strong> to <strong>Rejected</strong>. You may browse other available properties on SeaHomeNet anytime.`
        }
      </p>
      ${detailsTable}
    `;

    await sendRawEmail({
      to: params.userEmail,
      subject: isApproved
        ? `Application Approved — ${fullTitle} | SeaHomeNet`
        : `Application Update (Rejected) — ${fullTitle} | SeaHomeNet`,
      html: wrapEmailShell(
        isApproved ? 'APPROVED' : 'REJECTED',
        isApproved ? 'Your Property Application Was Approved!' : 'Application Status Update',
        userBody,
        params.userEmail
      ),
    });

    if (params.subAgentEmail && params.subAgentEmail.includes('@') && params.subAgentEmail.toLowerCase() !== String(params.userEmail || '').toLowerCase()) {
      const subAgentBody = `
        <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
          Hello,<br />
          The application for your property <strong>${fullTitle}</strong> (Applicant: <strong>${params.userName || 'Applicant'}</strong>) has been marked as <strong>${isApproved ? 'APPROVED' : 'REJECTED'}</strong>.
        </p>
        ${detailsTable}
      `;
      await sendRawEmail({
        to: params.subAgentEmail,
        subject: `Sub-Agent Property Update (${isApproved ? 'Approved' : 'Rejected'}) — ${fullTitle} | SeaHomeNet`,
        html: wrapEmailShell(isApproved ? 'APPROVED' : 'REJECTED', 'Application Status Updated', subAgentBody, params.subAgentEmail),
      });
    }
  },

  /**
   * Sends email to record owner & company owner when a sub-agent requests permission
   * to edit, approve/reject, or delete a Property / Application / Visit Request / Property Request.
   */
  async sendPermissionRequestEmail(params: {
    recipients: string[];
    requesterName: string;
    requesterEmail?: string;
    resourceType: string;
    resourceTitle: string;
    actionType: string;
    reason?: string;
    ownerName?: string;
    companyName?: string;
  }) {
    const uniqueRecipients = Array.from(
      new Set((params.recipients || []).map((e) => String(e || '').trim().toLowerCase()).filter(Boolean))
    );
    if (uniqueRecipients.length === 0) return;

    const sectionLabels: Record<string, string> = {
      property: 'Property',
      application: 'Applied Property',
      visit_request: 'Visit Request',
      property_request: 'Property Request',
    };
    const actionLabels: Record<string, string> = {
      edit: 'Edit / Update',
      delete: 'Delete',
      approve: 'Approve / Reject / Update Status',
      manage: 'Full Access (Edit, Approve & Delete)',
      both: 'Edit & Delete',
    };
    const sectionLabel = sectionLabels[params.resourceType] || 'Company Record';
    const actionLabel = actionLabels[params.actionType] || params.actionType;

    const detailsTable = `
      <div style="background: #f9fafb; border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin: 16px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Section', sectionLabel)}
            ${tableRow('Record', params.resourceTitle)}
            ${tableRow('Requested Action', actionLabel)}
            ${tableRow('Requested By (Sub-Agent)', `${params.requesterName}${params.requesterEmail ? ` (${params.requesterEmail})` : ''}`)}
            ${tableRow('Record Owner', params.ownerName || params.companyName || 'Company')}
            ${tableRow('Reason', params.reason || 'No reason provided')}
          </tbody>
        </table>
      </div>
    `;

    await Promise.all(
      uniqueRecipients.map((toEmail) => {
        const bodyHtml = `
          <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
            Hello <strong>${params.ownerName || params.companyName || 'Team'}</strong>,<br />
            Sub-Agent <strong>${params.requesterName}</strong> has requested permission to perform <strong>${actionLabel}</strong> on a <strong>${sectionLabel}</strong> in your SeaHomeNet Company Dashboard.
          </p>
          ${detailsTable}
          <p style="margin: 0; font-size: 13px; color: #6b7280;">
            Please log in to your <strong>Company Dashboard → Permission Requests</strong> to approve or reject this request.
          </p>
        `;
        return sendRawEmail({
          to: toEmail,
          subject: `Permission Request (${sectionLabel}) — ${params.resourceTitle} | SeaHomeNet`,
          html: wrapEmailShell('PERMISSION REQUEST', 'Sub-Agent Permission Approval Needed', bodyHtml, toEmail),
        });
      })
    );
  },

  /**
   * Sends email to requesting sub-agent (and company copy) when a permission request is Approved, Rejected, or Revoked.
   */
  async sendPermissionDecisionEmail(params: {
    requesterEmail: string;
    requesterName: string;
    companyEmail?: string;
    resourceType: string;
    resourceTitle: string;
    actionType: string;
    decision: 'approved' | 'rejected' | 'revoked';
    decidedByName?: string;
    decisionNote?: string;
  }) {
    const recipients = Array.from(
      new Set([params.requesterEmail, params.companyEmail].map((e) => String(e || '').trim().toLowerCase()).filter(Boolean))
    );
    if (recipients.length === 0) return;

    const sectionLabels: Record<string, string> = {
      property: 'Property',
      application: 'Applied Property',
      visit_request: 'Visit Request',
      property_request: 'Property Request',
    };
    const sectionLabel = sectionLabels[params.resourceType] || 'Company Record';
    const badge = params.decision.toUpperCase();
    const headingMap = {
      approved: 'Your Permission Request Was Approved',
      rejected: 'Your Permission Request Was Rejected',
      revoked: 'Property Access Permission Revoked',
    };

    const detailsTable = `
      <div style="background: #f9fafb; border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin: 16px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Section', sectionLabel)}
            ${tableRow('Record', params.resourceTitle)}
            ${tableRow('Decision', badge)}
            ${tableRow('Action Type', params.actionType)}
            ${tableRow('Decided By', params.decidedByName || 'Company Owner')}
            ${tableRow('Note', params.decisionNote || '—')}
          </tbody>
        </table>
      </div>
    `;

    await Promise.all(
      recipients.map((toEmail) => {
        const bodyHtml = `
          <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
            Hello <strong>${params.requesterName}</strong>,<br />
            Your permission request for <strong>${params.resourceTitle}</strong> (${sectionLabel}) has been <strong>${badge}</strong> by <strong>${params.decidedByName || 'Company Owner'}</strong>.
          </p>
          ${detailsTable}
        `;
        return sendRawEmail({
          to: toEmail,
          subject: `Permission ${badge}: ${params.resourceTitle} | SeaHomeNet`,
          html: wrapEmailShell(badge, headingMap[params.decision], bodyHtml, toEmail),
        });
      })
    );
  },

  /**
   * Notifies the main company owner email whenever a Sub-Agent adds, updates, deletes, or changes status
   * on a Property, Applied Property, Visit Request, or Property Request.
   */
  async sendSubAgentActivityEmail(params: {
    companyEmail: string;
    companyName?: string;
    subAgentName: string;
    subAgentEmail?: string;
    section: 'Property' | 'Applied Property' | 'Visit Request' | 'Property Request';
    action: string;
    recordTitle: string;
    details?: string;
  }) {
    if (!params.companyEmail) return;
    const detailsTable = `
      <div style="background: #f9fafb; border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; margin: 16px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${tableRow('Sub-Agent', `${params.subAgentName}${params.subAgentEmail ? ` (${params.subAgentEmail})` : ''}`)}
            ${tableRow('Section', params.section)}
            ${tableRow('Action', params.action)}
            ${tableRow('Record', params.recordTitle)}
            ${tableRow('Details', params.details)}
          </tbody>
        </table>
      </div>
    `;

    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 14px; color: #374151; line-height: 1.6;">
        Hello <strong>${params.companyName || 'Company Owner'}</strong>,<br />
        Your Sub-Agent <strong>${params.subAgentName}</strong> performed <strong>${params.action}</strong> on <strong>${params.recordTitle}</strong> (${params.section}).
      </p>
      ${detailsTable}
    `;

    await sendRawEmail({
      to: params.companyEmail,
      subject: `Sub-Agent Activity (${params.section}): ${params.action} — ${params.recordTitle} | SeaHomeNet`,
      html: wrapEmailShell('SUB-AGENT ACTIVITY', `${params.section} ${params.action}`, bodyHtml, params.companyEmail),
    });
  },
};

export default frontendMailService;
