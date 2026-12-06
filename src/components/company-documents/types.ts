export type DigitalDocKind = 'room-information' | 'invoice';

export type RoomInfoFee = { label: string; amount: string };

export type RoomInformationData = {
  title: string;
  propertyName: string;
  monthlyTotalLabel: string;
  monthlyFeesLeft: RoomInfoFee[];
  monthlyFeesRight: RoomInfoFee[];
  stationLabel: string;
  stationValue: string;
  addressLabel: string;
  address: string;
  mapLabel: string;
  mapUrl: string;
  layoutLabel: string;
  layout: string;
  area: string;
  loftLabel: string;
  loftArea: string;
  initialTotalLabel: string;
  initialFeesLeft: RoomInfoFee[];
  initialFeesRight: RoomInfoFee[];
  additionalLabel: string;
  additionalLines: string[];
  disclaimer: string;
};

export type InvoiceLine = {
  description: string;
  mark: string;
  price: string;
  tax: string;
  total: string;
};

export type InvoiceData = {
  title: string;
  invoiceNumberLabel: string;
  invoiceNumber: string;
  dateOfIssueLabel: string;
  dateOfIssue: string;
  billTo: string;
  detailsIntro: string;
  companyName: string;
  companyAddressLines: string[];
  companyTel: string;
  companyFax: string;
  totalAmountLabel: string;
  totalAmount: string;
  columns: {
    description: string;
    mark: string;
    price: string;
    tax: string;
    total: string;
  };
  lines: InvoiceLine[];
  taxSummaryHeaders: {
    taxRate: string;
    subtotal: string;
    tax: string;
    total: string;
  };
  taxRows: Array<{ rate: string; subtotal: string; tax: string }>;
  grandTotal: string;
  taxNote: string;
  noteLabel: string;
  note: string;
  dueLabel: string;
  dueDate: string;
  dueTime: string;
  bankEnTitle: string;
  bankEnLines: string[];
  bankJaTitle: string;
  bankJaLines: string[];
  /** Document corner/area for 口座情報 (JA): left | middle | right. Default right. */
  bankJaSide?: 'left' | 'middle' | 'right';
};

export type DigitalDocumentRecord = {
  id: string;
  kind: DigitalDocKind;
  name: string;
  isTemplate: boolean;
  updatedAt: string;
  data: RoomInformationData | InvoiceData;
  logoDataUrl: string;
  stampDataUrl: string;
  /** Digital stamp width/height in px (default 84) */
  stampSize?: number;
  /** Stamp nudge offset in px (positive X = right, positive Y = down) */
  stampOffsetX?: number;
  stampOffsetY?: number;
};

export const DEFAULT_STAMP_SIZE = 84;
export const MIN_STAMP_SIZE = 40;
export const MAX_STAMP_SIZE = 180;
export const STAMP_MOVE_STEP = 4;
export const STAMP_OFFSET_MIN = -240;
export const STAMP_OFFSET_MAX = 240;

export const DEFAULT_ROOM_LOGO = '/doc-assets/seahome-logo.png';
export const DEFAULT_INVOICE_LOGO = '/doc-assets/seahome-logo-invoice.png';
export const DEFAULT_STAMP = '/doc-assets/seahome-hanko.png';

export const defaultRoomInformationData = (): RoomInformationData => ({
  title: 'Room Information',
  propertyName: 'ユナイト中野島アルバトロス　203',
  monthlyTotalLabel: 'Monthly Payment Total : ¥60,490',
  monthlyFeesLeft: [
    { label: 'Rent', amount: '¥56,000' },
    { label: '24hr support fee', amount: '¥990' },
  ],
  monthlyFeesRight: [{ label: 'Manage fee', amount: '¥3,500' }],
  stationLabel: 'Station',
  stationValue: '10 min on foot from Nakanoshima station',
  addressLabel: 'Address',
  address: '川崎市多摩区布田14-18',
  mapLabel: 'MAP',
  mapUrl: 'https://maps.app.goo.gl/Sfcg2FBpg8Crez8y7',
  layoutLabel: 'Layout',
  layout: '1R',
  area: '11.48 ㎡',
  loftLabel: 'Loft',
  loftArea: '5.73 ㎡',
  initialTotalLabel: 'Initial cost Total : about ¥135,825 +Daily rent',
  initialFeesLeft: [
    { label: 'Life support fee', amount: '¥22,000' },
    { label: 'Guarantee company fee', amount: '¥30,245' },
    { label: '24hr support fee for 2monts', amount: '¥1,980' },
  ],
  initialFeesRight: [
    { label: 'Insurance', amount: '¥20,000' },
    { label: 'Agency fee', amount: '¥61,600' },
  ],
  additionalLabel: 'Additional\nInformation',
  additionalLines: [
    'You have to pay cleaning fee when you move out.',
    'There are TV, kettle, vacuum cleaner, rice cooker, washing machine, lights, micro wave.',
    'Free rent 1month',
  ],
  disclaimer: 'This cost is an estimate and may change at the time of the contract.',
});

export const defaultInvoiceData = (): InvoiceData => ({
  title: 'INVOICE',
  invoiceNumberLabel: 'INVOICE NUMBER:',
  invoiceNumber: 'T1021001069641',
  dateOfIssueLabel: 'DATE OF ISSUE:',
  dateOfIssue: '12-Nov-2026',
  billTo: 'Mr. Chethiya Wickramasinghe',
  detailsIntro: 'Details are as follows',
  companyName: 'SeaHome Co., Ltd.',
  companyAddressLines: [
    '1F,2-6 Oppama cho, Yokosuka shi,',
    'Kanagawa, 237-0064, Japan',
  ],
  companyTel: 'TEL: 046 - 876 - 6363',
  companyFax: 'FAX: 046 - 876 - 6785',
  totalAmountLabel: 'Total Amount',
  totalAmount: '¥164,905',
  columns: {
    description: 'Description',
    mark: '※',
    price: 'Price',
    tax: 'Tax',
    total: 'Total amount',
  },
  lines: [
    { description: 'Rent for Nov', mark: '', price: '¥0', tax: '¥0', total: '¥0' },
    { description: 'Rent for Dec -12days', mark: '', price: '¥21,677', tax: '¥0', total: '¥21,677' },
    { description: 'Manage fee for Nov', mark: '', price: '¥0', tax: '¥0', total: '¥0' },
    { description: 'Manage fee for Dec -12days', mark: '', price: '¥1,354', tax: '¥0', total: '¥1,354' },
    { description: '24hr support fee for Nov', mark: '', price: '¥990', tax: '¥0', total: '¥990' },
    { description: '24hr support fee for Dec', mark: '', price: '¥990', tax: '¥0', total: '¥990' },
    { description: 'Insurance', mark: '', price: '¥20,000', tax: '¥0', total: '¥20,000' },
    { description: 'Guarantee company fee', mark: '', price: '¥36,294', tax: '¥0', total: '¥36,294' },
    { description: 'Life support fee', mark: '', price: '¥20,000', tax: '¥2,000', total: '¥22,000' },
    { description: 'Agency fee', mark: '', price: '¥56,000', tax: '¥5,600', total: '¥61,600' },
    { description: '', mark: '', price: '¥0', tax: '¥0', total: '¥0' },
    { description: '', mark: '', price: '¥0', tax: '¥0', total: '¥0' },
  ],
  taxSummaryHeaders: {
    taxRate: 'Tax Rate',
    subtotal: 'Subtotal',
    tax: 'Tax',
    total: 'Total Amount',
  },
  taxRows: [
    { rate: '10%', subtotal: '¥157,305', tax: '¥7,600' },
    { rate: '8%', subtotal: '¥0', tax: '¥0' },
  ],
  grandTotal: '¥164,905',
  taxNote: '※the product with this mark means reducted tax rate',
  noteLabel: 'Note',
  note: 'ユナイト中野島アルバトロス　203',
  dueLabel: 'Payment due date',
  dueDate: '16-Nov-2026',
  dueTime: 'by 11:00AM',
  bankEnTitle: '<Bank details>',
  bankEnLines: [
    'GMO Aozora Net Bank',
    'Houjin Dai2 Eigyoubu',
    'Ordinary bank   1890045',
    'Account name : SeaHome Co., Ltd.',
  ],
  bankJaTitle: '＜口座情報＞',
  bankJaLines: [
    'ＧＭＯあおぞらネット銀行',
    '法人第二営業部　普通   1890045',
    '株式会社シーホーム',
    'カ）シーホーム　',
  ],
  bankJaSide: 'right',
});
