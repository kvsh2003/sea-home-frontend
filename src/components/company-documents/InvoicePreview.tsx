import React from 'react';
import { InvoiceData } from './types';

type Props = {
  data: InvoiceData;
  logoSrc: string;
  stampSrc?: string;
  stampSize?: number;
  stampOffsetX?: number;
  stampOffsetY?: number;
};

const InvoicePreview: React.FC<Props> = ({
  data,
  logoSrc,
  stampSrc,
  stampSize = 84,
  stampOffsetX = 0,
  stampOffsetY = 0,
}) => {
  return (
    <div className="cdocs-a4 inv-sheet" data-doc-kind="invoice">
      <div className="inv-top">
        <div>{logoSrc ? <img className="inv-logo" src={logoSrc} alt="Company logo" /> : null}</div>
        <h1 className="inv-title">{data.title}</h1>
        <div className="inv-meta">
          <div>
            {data.invoiceNumberLabel} {data.invoiceNumber}
          </div>
          <div>
            {data.dateOfIssueLabel} {data.dateOfIssue}
          </div>
        </div>
      </div>

      <div className="inv-parties">
        <div>
          <div className="inv-bill-to">{data.billTo}</div>
          <div className="inv-details-intro">{data.detailsIntro}</div>
          <div className="inv-total-row">
            <span>{data.totalAmountLabel}</span>
            <span className="amount">{data.totalAmount}</span>
          </div>
        </div>
        <div className="inv-company">
          <div className="inv-company-name">{data.companyName}</div>
          {data.companyAddressLines.map((line, idx) => (
            <div key={`addr-${idx}`}>{line}</div>
          ))}
          <div>{data.companyTel}</div>
          <div>{data.companyFax}</div>
          {stampSrc ? (
            <img
              className="inv-stamp"
              src={stampSrc}
              alt="Digital stamp"
              style={{
                width: stampSize,
                height: stampSize,
                transform: `translate(${stampOffsetX}px, ${stampOffsetY}px)`,
              }}
            />
          ) : null}
        </div>
      </div>

      <table className="inv-table">
        <thead>
          <tr>
            <th>{data.columns.description}</th>
            <th className="mark">{data.columns.mark}</th>
            <th className="num">{data.columns.price}</th>
            <th className="num">{data.columns.tax}</th>
            <th className="num">{data.columns.total}</th>
          </tr>
        </thead>
        <tbody>
          {data.lines.map((line, idx) => (
            <tr key={`line-${idx}`}>
              <td className="desc">{line.description}</td>
              <td className="mark">{line.mark}</td>
              <td className="num">{line.price}</td>
              <td className="num">{line.tax}</td>
              <td className="num">{line.total}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="inv-summary-wrap">
        <table className="inv-summary">
          <tbody>
            <tr>
              <th>{data.taxSummaryHeaders.taxRate}</th>
              <th>{data.taxSummaryHeaders.subtotal}</th>
              <th>{data.taxSummaryHeaders.tax}</th>
              <th rowSpan={3} className="grand">
                {data.taxSummaryHeaders.total}
                <div style={{ marginTop: 8 }}>{data.grandTotal}</div>
              </th>
            </tr>
            {data.taxRows.map((row, idx) => (
              <tr key={`tax-${idx}`}>
                <td>{row.rate}</td>
                <td>{row.subtotal}</td>
                <td>{row.tax}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="inv-tax-note">{data.taxNote}</div>

      <div className="inv-box">
        <div className="inv-box-label">{data.noteLabel}</div>
        <div className="inv-box-body">{data.note}</div>
      </div>

      <div className="inv-box">
        <div className="inv-box-label">{data.dueLabel}</div>
        <div className="inv-box-body inv-due-body">
          <span>{data.dueDate}</span>
          <span>{data.dueTime}</span>
        </div>
      </div>

      <div className={`inv-banks inv-banks-ja-${data.bankJaSide || 'right'}`}>
        <div className="inv-bank-en">
          <strong>{data.bankEnTitle}</strong>
          {data.bankEnLines.map((line, idx) => (
            <div key={`ben-${idx}`}>{line}</div>
          ))}
        </div>
        <div className="inv-bank-ja">
          <strong>{data.bankJaTitle}</strong>
          {data.bankJaLines.map((line, idx) => (
            <div key={`bja-${idx}`}>{line}</div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
