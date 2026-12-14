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
  <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; background: #f4f5f7; padding: 32px 16px;">
    <div style="max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden;">
      <div style="background: #111827; color: #ffffff; padding: 24px 28px;">
        <div style="font-size: 11px; letter-spacing: 0.1em; opacity: 0.75; font-weight: 600;">${badge}</div>
        <h2 style="margin: 6px 0 0; font-size: 20px; font-weight: 600;">${heading}</h2>
      </div>
      <div style="padding: 28px;">
        ${bodyHtml}
        <p style="margin: 22px 0 0; font-size: 12px; color: #9ca3af;">
          This is an automated notification from SeaHomeNet for ${toEmail}.
        </p>
      </div>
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
};

export default frontendMailService;
