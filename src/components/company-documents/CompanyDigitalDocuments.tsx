import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Empty,
  Input,
  Slider,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  Upload,
  message,
  Popconfirm,
} from 'antd';
import {
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  FileAddOutlined,
  FileTextOutlined,
  PlusOutlined,
  MinusOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  SaveOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import InvoicePreview from './InvoicePreview';
import RoomInformationPreview from './RoomInformationPreview';
import { loadDigitalDocuments, saveDigitalDocuments } from './storage';
import {
  DEFAULT_INVOICE_LOGO,
  DEFAULT_ROOM_LOGO,
  DEFAULT_STAMP,
  DEFAULT_STAMP_SIZE,
  MAX_STAMP_SIZE,
  MIN_STAMP_SIZE,
  STAMP_MOVE_STEP,
  STAMP_OFFSET_MAX,
  STAMP_OFFSET_MIN,
  DigitalDocKind,
  DigitalDocumentRecord,
  InvoiceData,
  InvoiceLine,
  RoomInfoFee,
  RoomInformationData,
  defaultInvoiceData,
  defaultRoomInformationData,
} from './types';
import './CompanyDigitalDocuments.css';

const { Title, Text } = Typography;
const { TextArea } = Input;

type Props = {
  userId: string;
  companyName?: string;
  /** When company sidebar is closed, expand the manual details panel */
  wideEditPanel?: boolean;
};

type EditorMode = 'list' | 'edit';

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const newId = () => `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const CompanyDigitalDocuments: React.FC<Props> = ({ userId, companyName, wideEditPanel = false }) => {
  const [docs, setDocs] = useState<DigitalDocumentRecord[]>([]);
  const [mode, setMode] = useState<EditorMode>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kind, setKind] = useState<DigitalDocKind>('room-information');
  const [name, setName] = useState('');
  const [isTemplate, setIsTemplate] = useState(false);
  const [roomData, setRoomData] = useState<RoomInformationData>(defaultRoomInformationData());
  const [invoiceData, setInvoiceData] = useState<InvoiceData>(defaultInvoiceData());
  const [logoDataUrl, setLogoDataUrl] = useState(DEFAULT_ROOM_LOGO);
  const [stampDataUrl, setStampDataUrl] = useState(DEFAULT_STAMP);
  const [stampSize, setStampSize] = useState(DEFAULT_STAMP_SIZE);
  const [stampOffsetX, setStampOffsetX] = useState(0);
  const [stampOffsetY, setStampOffsetY] = useState(0);
  const [exporting, setExporting] = useState(false);

  const clampStampOffset = (value: number) =>
    Math.max(STAMP_OFFSET_MIN, Math.min(STAMP_OFFSET_MAX, value));

  const nudgeStamp = (axis: 'x' | 'y', delta: number) => {
    if (axis === 'x') setStampOffsetX((prev) => clampStampOffset(prev + delta));
    else setStampOffsetY((prev) => clampStampOffset(prev + delta));
  };
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDocs(loadDigitalDocuments(userId));
  }, [userId]);

  const persist = (next: DigitalDocumentRecord[]) => {
    setDocs(next);
    saveDigitalDocuments(userId, next);
  };

  const openNew = (nextKind: DigitalDocKind) => {
    setKind(nextKind);
    setEditingId(null);
    setIsTemplate(false);
    setName(
      nextKind === 'room-information'
        ? `Room Information - ${companyName || 'Property'}`
        : `Invoice - ${companyName || 'Client'}`
    );
    if (nextKind === 'room-information') {
      setRoomData(defaultRoomInformationData());
      setLogoDataUrl(DEFAULT_ROOM_LOGO);
    } else {
      setInvoiceData(defaultInvoiceData());
      setLogoDataUrl(DEFAULT_INVOICE_LOGO);
    }
    setStampDataUrl(DEFAULT_STAMP);
    setStampSize(DEFAULT_STAMP_SIZE);
    setStampOffsetX(0);
    setStampOffsetY(0);
    setMode('edit');
  };

  const openExisting = (record: DigitalDocumentRecord) => {
    setEditingId(record.id);
    setKind(record.kind);
    setName(record.name);
    setIsTemplate(record.isTemplate);
    setLogoDataUrl(record.logoDataUrl || (record.kind === 'invoice' ? DEFAULT_INVOICE_LOGO : DEFAULT_ROOM_LOGO));
    setStampDataUrl(record.stampDataUrl || DEFAULT_STAMP);
    setStampSize(record.stampSize || DEFAULT_STAMP_SIZE);
    setStampOffsetX(record.stampOffsetX || 0);
    setStampOffsetY(record.stampOffsetY || 0);
    if (record.kind === 'room-information') {
      setRoomData(record.data as RoomInformationData);
    } else {
      setInvoiceData(record.data as InvoiceData);
    }
    setMode('edit');
  };

  const currentPayload = useMemo(
    () => ({
      id: editingId || newId(),
      kind,
      name: name.trim() || (kind === 'room-information' ? 'Room Information' : 'Invoice'),
      isTemplate,
      updatedAt: new Date().toISOString(),
      data: kind === 'room-information' ? roomData : invoiceData,
      logoDataUrl,
      stampDataUrl,
      stampSize,
      stampOffsetX,
      stampOffsetY,
    }),
    [
      editingId,
      kind,
      name,
      isTemplate,
      roomData,
      invoiceData,
      logoDataUrl,
      stampDataUrl,
      stampSize,
      stampOffsetX,
      stampOffsetY,
    ]
  );

  const saveRecord = (asTemplate: boolean) => {
    const record: DigitalDocumentRecord = {
      ...currentPayload,
      isTemplate: asTemplate,
      id: editingId || currentPayload.id,
    };
    const without = docs.filter((d) => d.id !== record.id);
    persist([record, ...without]);
    setEditingId(record.id);
    setIsTemplate(asTemplate);
    message.success(asTemplate ? 'Saved as template' : 'Document saved');
  };

  const duplicateRecord = (record: DigitalDocumentRecord) => {
    const copy: DigitalDocumentRecord = {
      ...record,
      id: newId(),
      name: `${record.name} (copy)`,
      isTemplate: false,
      updatedAt: new Date().toISOString(),
    };
    persist([copy, ...docs]);
    message.success('Duplicated');
  };

  const deleteRecord = (id: string) => {
    persist(docs.filter((d) => d.id !== id));
    message.success('Deleted');
  };

  const exportPdf = async () => {
    if (!previewRef.current) return;
    try {
      setExporting(true);
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });
      const img = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(img, 'PNG', 0, 0, pageWidth, pageHeight);
      pdf.save(`${currentPayload.name.replace(/[\\/:*?"<>|]/g, '_')}.pdf`);
      message.success('PDF downloaded');
    } catch (err) {
      console.error(err);
      message.error('Failed to export PDF');
    } finally {
      setExporting(false);
    }
  };

  const onLogoUpload = async (file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    setLogoDataUrl(dataUrl);
    message.success('Logo added');
    return false;
  };

  const onStampUpload = async (file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    setStampDataUrl(dataUrl);
    message.success('Digital stamp added');
    return false;
  };

  const updateRoomFee = (
    side: 'monthlyFeesLeft' | 'monthlyFeesRight' | 'initialFeesLeft' | 'initialFeesRight',
    index: number,
    patch: Partial<RoomInfoFee>
  ) => {
    setRoomData((prev) => {
      const list = [...prev[side]];
      list[index] = { ...list[index], ...patch };
      return { ...prev, [side]: list };
    });
  };

  const updateInvoiceLine = (index: number, patch: Partial<InvoiceLine>) => {
    setInvoiceData((prev) => {
      const lines = [...prev.lines];
      lines[index] = { ...lines[index], ...patch };
      return { ...prev, lines };
    });
  };

  const documents = docs.filter((d) => !d.isTemplate);
  const templates = docs.filter((d) => d.isTemplate);

  if (mode === 'edit') {
    return (
      <div className="cdocs-shell">
        <div className="cdocs-toolbar">
          <Space wrap>
            <Button onClick={() => setMode('list')}>Back to list</Button>
            <Tag color={kind === 'invoice' ? 'blue' : 'geekblue'}>
              {kind === 'invoice' ? 'Invoice' : 'Room Information'}
            </Tag>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Document name"
              style={{ width: 280 }}
            />
          </Space>
          <Space wrap>
            <Button icon={<SaveOutlined />} type="primary" onClick={() => saveRecord(false)}>
              Save document
            </Button>
            <Button icon={<CopyOutlined />} onClick={() => saveRecord(true)}>
              Save as template
            </Button>
            <Button icon={<DownloadOutlined />} loading={exporting} onClick={exportPdf}>
              Download PDF
            </Button>
          </Space>
        </div>

        <div className={`cdocs-editor-layout${wideEditPanel ? ' cdocs-editor-layout-wide' : ''}`}>
          <div className={`cdocs-form-panel${wideEditPanel ? ' cdocs-form-panel-wide' : ''}`}>
            <Title level={5} style={{ marginTop: 0 }}>
              Manual details
            </Title>

            <div className="cdocs-asset-box">
              <Text strong>Logo (manual upload)</Text>
              <div style={{ marginTop: 8 }}>
                <Upload accept="image/*" showUploadList={false} beforeUpload={onLogoUpload}>
                  <Button icon={<UploadOutlined />}>Upload logo</Button>
                </Upload>
                <Button type="link" onClick={() => setLogoDataUrl(kind === 'invoice' ? DEFAULT_INVOICE_LOGO : DEFAULT_ROOM_LOGO)}>
                  Use sample logo
                </Button>
                <Button type="link" danger onClick={() => setLogoDataUrl('')}>
                  Remove logo
                </Button>
              </div>
              {logoDataUrl ? <img className="cdocs-asset-preview" src={logoDataUrl} alt="Logo preview" /> : null}
            </div>

            <div className="cdocs-asset-box">
              <Text strong>Digital stamp</Text>
              <div style={{ marginTop: 8 }}>
                <Upload accept="image/*" showUploadList={false} beforeUpload={onStampUpload}>
                  <Button icon={<UploadOutlined />}>Upload stamp / hanko</Button>
                </Upload>
                <Button type="link" onClick={() => setStampDataUrl(DEFAULT_STAMP)}>
                  Use sample stamp
                </Button>
                <Button type="link" danger onClick={() => setStampDataUrl('')}>
                  Remove stamp
                </Button>
              </div>
              {stampDataUrl ? (
                <>
                  <img
                    className="cdocs-asset-preview"
                    src={stampDataUrl}
                    alt="Stamp preview"
                    style={{ width: Math.min(stampSize, 120), height: Math.min(stampSize, 120) }}
                  />
                  <div style={{ marginTop: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text>Stamp size</Text>
                      <Text type="secondary">{stampSize}px</Text>
                    </div>
                    <Slider
                      min={MIN_STAMP_SIZE}
                      max={MAX_STAMP_SIZE}
                      value={stampSize}
                      onChange={(value) => setStampSize(Array.isArray(value) ? value[0] : value)}
                      marks={{
                        [MIN_STAMP_SIZE]: 'S',
                        [DEFAULT_STAMP_SIZE]: 'M',
                        [MAX_STAMP_SIZE]: 'L',
                      }}
                    />
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Text>Stamp position</Text>
                      <Text type="secondary">
                        X {stampOffsetX} / Y {stampOffsetY}
                      </Text>
                    </div>
                    <div className="cdocs-stamp-move">
                      <span />
                      <Button
                        icon={<ArrowUpOutlined />}
                        onClick={() => nudgeStamp('y', -STAMP_MOVE_STEP)}
                        title={`Up ${STAMP_MOVE_STEP}px`}
                      />
                      <span />
                      <Button
                        icon={<ArrowLeftOutlined />}
                        onClick={() => nudgeStamp('x', -STAMP_MOVE_STEP)}
                        title={`Left ${STAMP_MOVE_STEP}px`}
                      />
                      <Button
                        onClick={() => {
                          setStampOffsetX(0);
                          setStampOffsetY(0);
                        }}
                        title="Reset position"
                      >
                        Reset
                      </Button>
                      <Button
                        icon={<ArrowRightOutlined />}
                        onClick={() => nudgeStamp('x', STAMP_MOVE_STEP)}
                        title={`Right ${STAMP_MOVE_STEP}px`}
                      />
                      <span />
                      <Button
                        icon={<ArrowDownOutlined />}
                        onClick={() => nudgeStamp('y', STAMP_MOVE_STEP)}
                        title={`Down ${STAMP_MOVE_STEP}px`}
                      />
                      <span />
                    </div>
                    <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <Button size="small" icon={<MinusOutlined />} onClick={() => nudgeStamp('x', -STAMP_MOVE_STEP)}>
                        Left −
                      </Button>
                      <Button size="small" icon={<PlusOutlined />} onClick={() => nudgeStamp('x', STAMP_MOVE_STEP)}>
                        Right +
                      </Button>
                      <Button size="small" icon={<MinusOutlined />} onClick={() => nudgeStamp('y', -STAMP_MOVE_STEP)}>
                        Up −
                      </Button>
                      <Button size="small" icon={<PlusOutlined />} onClick={() => nudgeStamp('y', STAMP_MOVE_STEP)}>
                        Down +
                      </Button>
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            {kind === 'room-information' ? (
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <label>
                  Title
                  <Input value={roomData.title} onChange={(e) => setRoomData({ ...roomData, title: e.target.value })} />
                </label>
                <label>
                  Property name
                  <Input
                    value={roomData.propertyName}
                    onChange={(e) => setRoomData({ ...roomData, propertyName: e.target.value })}
                  />
                </label>
                <label>
                  Monthly total label
                  <Input
                    value={roomData.monthlyTotalLabel}
                    onChange={(e) => setRoomData({ ...roomData, monthlyTotalLabel: e.target.value })}
                  />
                </label>
                <Text strong>Monthly fees (left)</Text>
                {roomData.monthlyFeesLeft.map((fee, idx) => (
                  <div className="cdocs-fee-editor-row" key={`mfl-${idx}`}>
                    <Input value={fee.label} onChange={(e) => updateRoomFee('monthlyFeesLeft', idx, { label: e.target.value })} />
                    <Input value={fee.amount} onChange={(e) => updateRoomFee('monthlyFeesLeft', idx, { amount: e.target.value })} />
                    <Button
                      danger
                      onClick={() =>
                        setRoomData({
                          ...roomData,
                          monthlyFeesLeft: roomData.monthlyFeesLeft.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      -
                    </Button>
                  </div>
                ))}
                <Button
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() =>
                    setRoomData({
                      ...roomData,
                      monthlyFeesLeft: [...roomData.monthlyFeesLeft, { label: 'Fee', amount: '¥0' }],
                    })
                  }
                >
                  Add left fee
                </Button>
                <Text strong>Monthly fees (right)</Text>
                {roomData.monthlyFeesRight.map((fee, idx) => (
                  <div className="cdocs-fee-editor-row" key={`mfr-${idx}`}>
                    <Input value={fee.label} onChange={(e) => updateRoomFee('monthlyFeesRight', idx, { label: e.target.value })} />
                    <Input value={fee.amount} onChange={(e) => updateRoomFee('monthlyFeesRight', idx, { amount: e.target.value })} />
                    <Button
                      danger
                      onClick={() =>
                        setRoomData({
                          ...roomData,
                          monthlyFeesRight: roomData.monthlyFeesRight.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      -
                    </Button>
                  </div>
                ))}
                <Button
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() =>
                    setRoomData({
                      ...roomData,
                      monthlyFeesRight: [...roomData.monthlyFeesRight, { label: 'Fee', amount: '¥0' }],
                    })
                  }
                >
                  Add right fee
                </Button>
                <label>
                  Station
                  <Input
                    value={roomData.stationValue}
                    onChange={(e) => setRoomData({ ...roomData, stationValue: e.target.value })}
                  />
                </label>
                <label>
                  Address
                  <Input value={roomData.address} onChange={(e) => setRoomData({ ...roomData, address: e.target.value })} />
                </label>
                <label>
                  Map URL
                  <Input value={roomData.mapUrl} onChange={(e) => setRoomData({ ...roomData, mapUrl: e.target.value })} />
                </label>
                <Space wrap style={{ width: '100%' }}>
                  <Input
                    addonBefore="Layout"
                    value={roomData.layout}
                    onChange={(e) => setRoomData({ ...roomData, layout: e.target.value })}
                    style={{ width: 160 }}
                  />
                  <Input
                    addonBefore="Area"
                    value={roomData.area}
                    onChange={(e) => setRoomData({ ...roomData, area: e.target.value })}
                    style={{ width: 180 }}
                  />
                  <Input
                    addonBefore="Loft"
                    value={roomData.loftArea}
                    onChange={(e) => setRoomData({ ...roomData, loftArea: e.target.value })}
                    style={{ width: 180 }}
                  />
                </Space>
                <label>
                  Initial cost label
                  <Input
                    value={roomData.initialTotalLabel}
                    onChange={(e) => setRoomData({ ...roomData, initialTotalLabel: e.target.value })}
                  />
                </label>
                <Text strong>Initial fees (left)</Text>
                {roomData.initialFeesLeft.map((fee, idx) => (
                  <div className="cdocs-fee-editor-row" key={`ifl-${idx}`}>
                    <Input value={fee.label} onChange={(e) => updateRoomFee('initialFeesLeft', idx, { label: e.target.value })} />
                    <Input value={fee.amount} onChange={(e) => updateRoomFee('initialFeesLeft', idx, { amount: e.target.value })} />
                    <Button
                      danger
                      onClick={() =>
                        setRoomData({
                          ...roomData,
                          initialFeesLeft: roomData.initialFeesLeft.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      -
                    </Button>
                  </div>
                ))}
                <Button
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() =>
                    setRoomData({
                      ...roomData,
                      initialFeesLeft: [...roomData.initialFeesLeft, { label: 'Fee', amount: '¥0' }],
                    })
                  }
                >
                  Add left fee
                </Button>
                <Text strong>Initial fees (right)</Text>
                {roomData.initialFeesRight.map((fee, idx) => (
                  <div className="cdocs-fee-editor-row" key={`ifr-${idx}`}>
                    <Input value={fee.label} onChange={(e) => updateRoomFee('initialFeesRight', idx, { label: e.target.value })} />
                    <Input value={fee.amount} onChange={(e) => updateRoomFee('initialFeesRight', idx, { amount: e.target.value })} />
                    <Button
                      danger
                      onClick={() =>
                        setRoomData({
                          ...roomData,
                          initialFeesRight: roomData.initialFeesRight.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      -
                    </Button>
                  </div>
                ))}
                <Button
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() =>
                    setRoomData({
                      ...roomData,
                      initialFeesRight: [...roomData.initialFeesRight, { label: 'Fee', amount: '¥0' }],
                    })
                  }
                >
                  Add right fee
                </Button>
                <label>
                  Additional information (one line per item)
                  <TextArea
                    rows={4}
                    value={roomData.additionalLines.join('\n')}
                    onChange={(e) =>
                      setRoomData({
                        ...roomData,
                        additionalLines: e.target.value.split('\n'),
                      })
                    }
                  />
                </label>
                <label>
                  Disclaimer
                  <TextArea
                    rows={2}
                    value={roomData.disclaimer}
                    onChange={(e) => setRoomData({ ...roomData, disclaimer: e.target.value })}
                  />
                </label>
              </Space>
            ) : (
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <label>
                  Invoice number
                  <Input
                    value={invoiceData.invoiceNumber}
                    onChange={(e) => setInvoiceData({ ...invoiceData, invoiceNumber: e.target.value })}
                  />
                </label>
                <label>
                  Date of issue
                  <Input
                    value={invoiceData.dateOfIssue}
                    onChange={(e) => setInvoiceData({ ...invoiceData, dateOfIssue: e.target.value })}
                  />
                </label>
                <label>
                  Bill to
                  <Input value={invoiceData.billTo} onChange={(e) => setInvoiceData({ ...invoiceData, billTo: e.target.value })} />
                </label>
                <label>
                  Company name
                  <Input
                    value={invoiceData.companyName}
                    onChange={(e) => setInvoiceData({ ...invoiceData, companyName: e.target.value })}
                  />
                </label>
                <label>
                  Company address (one line per row)
                  <TextArea
                    rows={2}
                    value={invoiceData.companyAddressLines.join('\n')}
                    onChange={(e) =>
                      setInvoiceData({
                        ...invoiceData,
                        companyAddressLines: e.target.value.split('\n'),
                      })
                    }
                  />
                </label>
                <label>
                  TEL
                  <Input
                    value={invoiceData.companyTel}
                    onChange={(e) => setInvoiceData({ ...invoiceData, companyTel: e.target.value })}
                  />
                </label>
                <label>
                  FAX
                  <Input
                    value={invoiceData.companyFax}
                    onChange={(e) => setInvoiceData({ ...invoiceData, companyFax: e.target.value })}
                  />
                </label>
                <label>
                  Total amount (top summary)
                  <Input
                    value={invoiceData.totalAmount}
                    onChange={(e) => setInvoiceData({ ...invoiceData, totalAmount: e.target.value })}
                  />
                </label>
                <Text strong>Line items</Text>
                {invoiceData.lines.map((line, idx) => (
                  <div className="cdocs-line-editor-row" key={`ln-${idx}`}>
                    <Input
                      placeholder="Description"
                      value={line.description}
                      onChange={(e) => updateInvoiceLine(idx, { description: e.target.value })}
                    />
                    <Input placeholder="※" value={line.mark} onChange={(e) => updateInvoiceLine(idx, { mark: e.target.value })} />
                    <Input placeholder="Price" value={line.price} onChange={(e) => updateInvoiceLine(idx, { price: e.target.value })} />
                    <Input placeholder="Tax" value={line.tax} onChange={(e) => updateInvoiceLine(idx, { tax: e.target.value })} />
                    <Input placeholder="Total" value={line.total} onChange={(e) => updateInvoiceLine(idx, { total: e.target.value })} />
                    <Button
                      danger
                      onClick={() =>
                        setInvoiceData({
                          ...invoiceData,
                          lines: invoiceData.lines.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      -
                    </Button>
                  </div>
                ))}
                <Button
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() =>
                    setInvoiceData({
                      ...invoiceData,
                      lines: [...invoiceData.lines, { description: '', mark: '', price: '¥0', tax: '¥0', total: '¥0' }],
                    })
                  }
                >
                  Add line
                </Button>

                <Text strong>Tax summary (Tax Rate / Subtotal / Tax / Total Amount)</Text>
                <div className="cdocs-line-editor-row" style={{ gridTemplateColumns: '1fr 1fr 1fr 1.2fr' }}>
                  <Input
                    addonBefore="Rate hdr"
                    value={invoiceData.taxSummaryHeaders.taxRate}
                    onChange={(e) =>
                      setInvoiceData({
                        ...invoiceData,
                        taxSummaryHeaders: { ...invoiceData.taxSummaryHeaders, taxRate: e.target.value },
                      })
                    }
                  />
                  <Input
                    addonBefore="Subtotal hdr"
                    value={invoiceData.taxSummaryHeaders.subtotal}
                    onChange={(e) =>
                      setInvoiceData({
                        ...invoiceData,
                        taxSummaryHeaders: { ...invoiceData.taxSummaryHeaders, subtotal: e.target.value },
                      })
                    }
                  />
                  <Input
                    addonBefore="Tax hdr"
                    value={invoiceData.taxSummaryHeaders.tax}
                    onChange={(e) =>
                      setInvoiceData({
                        ...invoiceData,
                        taxSummaryHeaders: { ...invoiceData.taxSummaryHeaders, tax: e.target.value },
                      })
                    }
                  />
                  <Input
                    addonBefore="Total hdr"
                    value={invoiceData.taxSummaryHeaders.total}
                    onChange={(e) =>
                      setInvoiceData({
                        ...invoiceData,
                        taxSummaryHeaders: { ...invoiceData.taxSummaryHeaders, total: e.target.value },
                      })
                    }
                  />
                </div>
                <label>
                  Total Amount (summary box)
                  <Input
                    value={invoiceData.grandTotal}
                    onChange={(e) => setInvoiceData({ ...invoiceData, grandTotal: e.target.value })}
                  />
                </label>
                {invoiceData.taxRows.map((row, idx) => (
                  <div className="cdocs-line-editor-row" key={`tax-row-${idx}`} style={{ gridTemplateColumns: '0.8fr 1fr 1fr auto' }}>
                    <Input
                      addonBefore="Rate"
                      value={row.rate}
                      onChange={(e) => {
                        const taxRows = [...invoiceData.taxRows];
                        taxRows[idx] = { ...taxRows[idx], rate: e.target.value };
                        setInvoiceData({ ...invoiceData, taxRows });
                      }}
                    />
                    <Input
                      addonBefore="Subtotal"
                      value={row.subtotal}
                      onChange={(e) => {
                        const taxRows = [...invoiceData.taxRows];
                        taxRows[idx] = { ...taxRows[idx], subtotal: e.target.value };
                        setInvoiceData({ ...invoiceData, taxRows });
                      }}
                    />
                    <Input
                      addonBefore="Tax"
                      value={row.tax}
                      onChange={(e) => {
                        const taxRows = [...invoiceData.taxRows];
                        taxRows[idx] = { ...taxRows[idx], tax: e.target.value };
                        setInvoiceData({ ...invoiceData, taxRows });
                      }}
                    />
                    <Button
                      danger
                      onClick={() =>
                        setInvoiceData({
                          ...invoiceData,
                          taxRows: invoiceData.taxRows.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      -
                    </Button>
                  </div>
                ))}
                <Button
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() =>
                    setInvoiceData({
                      ...invoiceData,
                      taxRows: [...invoiceData.taxRows, { rate: '0%', subtotal: '¥0', tax: '¥0' }],
                    })
                  }
                >
                  Add tax rate row
                </Button>
                <label>
                  Tax note
                  <Input
                    value={invoiceData.taxNote}
                    onChange={(e) => setInvoiceData({ ...invoiceData, taxNote: e.target.value })}
                  />
                </label>

                <label>
                  Note
                  <Input value={invoiceData.note} onChange={(e) => setInvoiceData({ ...invoiceData, note: e.target.value })} />
                </label>
                <Space wrap>
                  <Input
                    addonBefore="Due date"
                    value={invoiceData.dueDate}
                    onChange={(e) => setInvoiceData({ ...invoiceData, dueDate: e.target.value })}
                    style={{ width: 240 }}
                  />
                  <Input
                    addonBefore="Time"
                    value={invoiceData.dueTime}
                    onChange={(e) => setInvoiceData({ ...invoiceData, dueTime: e.target.value })}
                    style={{ width: 200 }}
                  />
                </Space>
                <label>
                  Bank details (EN)
                  <TextArea
                    rows={4}
                    value={invoiceData.bankEnLines.join('\n')}
                    onChange={(e) =>
                      setInvoiceData({
                        ...invoiceData,
                        bankEnLines: e.target.value.split('\n'),
                      })
                    }
                  />
                </label>
                <label>
                  口座情報 (JA)
                  <TextArea
                    rows={4}
                    value={invoiceData.bankJaLines.join('\n')}
                    onChange={(e) =>
                      setInvoiceData({
                        ...invoiceData,
                        bankJaLines: e.target.value.split('\n'),
                      })
                    }
                  />
                </label>
                <div>
                  <Text strong>口座情報 position (document corner)</Text>
                  <div style={{ marginTop: 8 }}>
                    <Space wrap>
                      <Button
                        type={(invoiceData.bankJaSide || 'right') === 'left' ? 'primary' : 'default'}
                        onClick={() => setInvoiceData({ ...invoiceData, bankJaSide: 'left' })}
                      >
                        Left corner
                      </Button>
                      <Button
                        type={(invoiceData.bankJaSide || 'right') === 'middle' ? 'primary' : 'default'}
                        onClick={() => setInvoiceData({ ...invoiceData, bankJaSide: 'middle' })}
                      >
                        Middle
                      </Button>
                      <Button
                        type={(invoiceData.bankJaSide || 'right') === 'right' ? 'primary' : 'default'}
                        onClick={() => setInvoiceData({ ...invoiceData, bankJaSide: 'right' })}
                      >
                        Right corner
                      </Button>
                    </Space>
                  </div>
                </div>
              </Space>
            )}
          </div>

          <div className="cdocs-preview-panel">
            <div ref={previewRef}>
              {kind === 'room-information' ? (
                <RoomInformationPreview
                  data={roomData}
                  logoSrc={logoDataUrl}
                  stampSrc={stampDataUrl || undefined}
                  stampSize={stampSize}
                  stampOffsetX={stampOffsetX}
                  stampOffsetY={stampOffsetY}
                />
              ) : (
                <InvoicePreview
                  data={invoiceData}
                  logoSrc={logoDataUrl}
                  stampSrc={stampDataUrl || undefined}
                  stampSize={stampSize}
                  stampOffsetX={stampOffsetX}
                  stampOffsetY={stampOffsetY}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Type',
      dataIndex: 'kind',
      key: 'kind',
      render: (value: DigitalDocKind) =>
        value === 'invoice' ? <Tag color="blue">Invoice</Tag> : <Tag color="geekblue">Room Information</Tag>,
    },
    {
      title: 'Updated',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (value: string) => new Date(value).toLocaleString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: unknown, record: DigitalDocumentRecord) => (
        <Space wrap>
          <Button size="small" icon={<EditOutlined />} onClick={() => openExisting(record)}>
            Edit
          </Button>
          <Button size="small" icon={<CopyOutlined />} onClick={() => duplicateRecord(record)}>
            Duplicate
          </Button>
          <Popconfirm title="Delete this item?" onConfirm={() => deleteRecord(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="cdocs-shell">
      <div className="cdocs-toolbar">
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Digital documents
          </Title>
          <Text type="secondary">
            Create Room Information and Invoice sheets manually, save templates, add logo & digital stamp.
          </Text>
        </div>
        <Space wrap>
          <Button type="primary" icon={<FileAddOutlined />} onClick={() => openNew('room-information')}>
            New Room Information
          </Button>
          <Button type="primary" icon={<FileTextOutlined />} onClick={() => openNew('invoice')}>
            New Invoice
          </Button>
        </Space>
      </div>

      <Tabs
        items={[
          {
            key: 'documents',
            label: `Documents (${documents.length})`,
            children: documents.length ? (
              <Table rowKey="id" dataSource={documents} columns={columns} pagination={{ pageSize: 8 }} />
            ) : (
              <Empty description="No saved documents yet. Create one from the sample formats." />
            ),
          },
          {
            key: 'templates',
            label: `Templates (${templates.length})`,
            children: templates.length ? (
              <Table
                rowKey="id"
                dataSource={templates}
                columns={[
                  ...columns.slice(0, 3),
                  {
                    title: 'Actions',
                    key: 'actions',
                    render: (_: unknown, record: DigitalDocumentRecord) => (
                      <Space wrap>
                        <Button
                          size="small"
                          type="primary"
                          onClick={() => {
                            const fromTemplate: DigitalDocumentRecord = {
                              ...record,
                              id: newId(),
                              name: `${record.name.replace(/ \(template\)$/i, '')}`,
                              isTemplate: false,
                              updatedAt: new Date().toISOString(),
                            };
                            openExisting(fromTemplate);
                          }}
                        >
                          Use template
                        </Button>
                        <Button size="small" icon={<EditOutlined />} onClick={() => openExisting(record)}>
                          Edit template
                        </Button>
                        <Popconfirm title="Delete this template?" onConfirm={() => deleteRecord(record.id)}>
                          <Button size="small" danger icon={<DeleteOutlined />}>
                            Delete
                          </Button>
                        </Popconfirm>
                      </Space>
                    ),
                  },
                ]}
                pagination={{ pageSize: 8 }}
              />
            ) : (
              <Empty description="No templates yet. Open a document and click Save as template." />
            ),
          },
        ]}
      />
    </div>
  );
};

export default CompanyDigitalDocuments;
