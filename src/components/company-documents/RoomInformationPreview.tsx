import React from 'react';
import { RoomInformationData } from './types';

type Props = {
  data: RoomInformationData;
  logoSrc: string;
  stampSrc?: string;
  stampSize?: number;
  stampOffsetX?: number;
  stampOffsetY?: number;
  stampStyle?: React.CSSProperties;
};

const RoomInformationPreview: React.FC<Props> = ({
  data,
  logoSrc,
  stampSrc,
  stampSize = 84,
  stampOffsetX = 0,
  stampOffsetY = 0,
  stampStyle,
}) => {
  return (
    <div className="cdocs-a4 ri-sheet" data-doc-kind="room-information">
      <div className="ri-header">
        <h1 className="ri-title">{data.title}</h1>
        {logoSrc ? <img className="ri-logo" src={logoSrc} alt="Company logo" /> : null}
      </div>

      <div className="ri-frame">
        <div className="ri-row ri-property">{data.propertyName}</div>

        <div className="ri-row ri-section-title">{data.monthlyTotalLabel}</div>
        <div className="ri-row" style={{ borderBottomStyle: 'solid' }}>
          <div className="ri-fees">
            <div className="ri-fees-col">
              {data.monthlyFeesLeft.map((fee, idx) => (
                <div className="ri-fee-line" key={`ml-${idx}`}>
                  <span>{fee.label}</span>
                  <span>{fee.amount}</span>
                </div>
              ))}
            </div>
            <div className="ri-fees-col">
              {data.monthlyFeesRight.map((fee, idx) => (
                <div className="ri-fee-line" key={`mr-${idx}`}>
                  <span>{fee.label}</span>
                  <span>{fee.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="ri-row">
          <div className="ri-label-cell">{data.stationLabel}</div>
          <div className="ri-value-cell">{data.stationValue}</div>
        </div>
        <div className="ri-row">
          <div className="ri-label-cell">{data.addressLabel}</div>
          <div className="ri-value-cell">{data.address}</div>
        </div>
        <div className="ri-row">
          <div className="ri-label-cell">{data.mapLabel}</div>
          <div className="ri-value-cell">
            <a className="ri-map-link" href={data.mapUrl} target="_blank" rel="noreferrer">
              {data.mapUrl}
            </a>
          </div>
        </div>

        <div className="ri-row" style={{ padding: 0 }}>
          <div className="ri-layout-grid">
            <div>{data.layoutLabel}</div>
            <div>{data.layout}</div>
            <div>{data.area}</div>
            <div>{data.loftLabel}</div>
            <div>{data.loftArea}</div>
          </div>
        </div>

        <div className="ri-row ri-section-title">{data.initialTotalLabel}</div>
        <div className="ri-row">
          <div className="ri-fees">
            <div className="ri-fees-col">
              {data.initialFeesLeft.map((fee, idx) => (
                <div className="ri-fee-line" key={`il-${idx}`}>
                  <span>{fee.label}</span>
                  <span>{fee.amount}</span>
                </div>
              ))}
            </div>
            <div className="ri-fees-col">
              {data.initialFeesRight.map((fee, idx) => (
                <div className="ri-fee-line" key={`ir-${idx}`}>
                  <span>{fee.label}</span>
                  <span>{fee.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="ri-row ri-additional">
          <div className="ri-label-cell">{data.additionalLabel}</div>
          <div className="ri-value-cell">
            {data.additionalLines.map((line, idx) => (
              <div key={`add-${idx}`}>{line}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="ri-disclaimer">{data.disclaimer}</div>

      {stampSrc ? (
        <img
          className="ri-stamp"
          src={stampSrc}
          alt="Digital stamp"
          style={{
            width: stampSize,
            height: stampSize,
            transform: `translate(${stampOffsetX}px, ${stampOffsetY}px)`,
            ...(stampStyle || { right: 48, bottom: 72 }),
          }}
        />
      ) : null}
    </div>
  );
};

export default RoomInformationPreview;
