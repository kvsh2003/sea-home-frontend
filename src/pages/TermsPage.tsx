import React from 'react';
import { useTranslation } from 'react-i18next';
import { Typography, Card, Row, Col, Divider, Anchor, Alert } from 'antd';
import Footer from '../components/Footer';

const { Title, Paragraph, Text } = Typography;

const TermsPage: React.FC = () => {
	const { t } = useTranslation();
	
	return (
		<React.Fragment>
			<div style={{ background: '#f5f7fb', minHeight: '100vh' }}>
			<div style={{
				background: 'linear-gradient(135deg, #1890ff 0%, #722ed1 100%)',
				color: 'white',
				padding: '64px 0'
			}}>
				<div className="page-container" style={{ padding: '0 20px' }}>
					<Title level={1} style={{ color: 'white', marginBottom: 8 }}>{t('terms.title')}</Title>
					<Paragraph style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.05rem', margin: 0 }}>
						{t('terms.subtitle')}
					</Paragraph>
				</div>
			</div>

			<div className="page-container" style={{ padding: '32px 20px' }}>
				<Row gutter={[24, 24]}>
					<Col xs={24} lg={6}>
						<Card style={{ borderRadius: 12 }}>
							<Title level={4} style={{ marginBottom: 12 }}>{t('terms.contents')}</Title>
							<Anchor affix={false} items={[
								{ key: 'scope', href: '#scope', title: '1. Scope & Acceptance' },
								{ key: 'eligibility', href: '#eligibility', title: '2. Eligibility' },
								{ key: 'accounts', href: '#accounts', title: '3. Accounts & Security' },
								{ key: 'use', href: '#use', title: '4. Acceptable Use (Strict)' },
								{ key: 'listings', href: '#listings', title: '5. Listings & Applications' },
								{ key: 'payments', href: '#payments', title: '6. Fees & Payments' },
								{ key: 'privacy', href: '#privacy', title: '7. Privacy' },
								{ key: 'ip', href: '#ip', title: '8. Intellectual Property' },
								{ key: 'termination', href: '#termination', title: '9. Suspension & Termination' },
								{ key: 'disclaimers', href: '#disclaimers', title: '10. Disclaimers' },
								{ key: 'liability', href: '#liability', title: '11. Limitation of Liability' },
								{ key: 'indemnity', href: '#indemnity', title: '12. Indemnification' },
								{ key: 'law', href: '#law', title: '13. Governing Law' },
								{ key: 'changes', href: '#changes', title: '14. Changes to Terms' },
								{ key: 'contact', href: '#contact', title: '15. Contact' },
							]} />
						</Card>
					</Col>
					<Col xs={24} lg={18}>
						<Card style={{ borderRadius: 12, boxShadow: '0 6px 24px rgba(0,0,0,0.08)' }}>
							<Alert
								message={t('terms.strictPolicy')}
								description={t('terms.strictPolicyDesc')}
								type="warning"
								showIcon
								style={{ marginBottom: 16 }}
							/>

							<div id="scope">
								<Title level={3}>1. Scope & Acceptance</Title>
								<Paragraph>
									These Terms govern your use of the SeaHome Net website, services, and any related applications (the “Services”). By creating an account, browsing properties, or submitting applications, you accept these Terms and our Privacy Policy.
								</Paragraph>
							</div>

							<Divider />

							<div id="eligibility">
								<Title level={3}>2. Eligibility</Title>
								<Paragraph>
									You must be at least 18 years old and legally capable of entering into contracts. We may request identity verification at any time and suspend or refuse service if verification fails or fraud is suspected.
								</Paragraph>
							</div>

							<Divider />

							<div id="accounts">
								<Title level={3}>3. Accounts & Security</Title>
								<Paragraph>
									You are responsible for maintaining account security and for all activity under your account. Use strong passwords and enable available security features. Notify us immediately of unauthorized use.
								</Paragraph>
							</div>

							<Divider />

							<div id="use">
								<Title level={3}>4. Acceptable Use (Strict)</Title>
								<Paragraph>
									You agree NOT to: (a) misrepresent identity or submit false documents; (b) scrape, harvest, or misuse data; (c) post unlawful, discriminatory, or defamatory content; (d) bypass security or abuse APIs; (e) interfere with operations; (f) solicit or transact outside the platform in violation of partner rules. We may log activity and enforce with immediate suspension.
								</Paragraph>
							</div>

							<Divider />

							<div id="listings">
								<Title level={3}>5. Listings & Applications</Title>
								<Paragraph>
									Listings may change or be withdrawn at any time. Application submissions do not guarantee approval. You must provide accurate information and required documentation. Fraud or misrepresentation will result in rejection and possible account termination.
								</Paragraph>
							</div>

							<Divider />

							<div id="payments">
								<Title level={3}>6. Fees & Payments</Title>
								<Paragraph>
									Certain services may require payment. All fees are disclosed prior to charge and are non-refundable unless required by law. Chargebacks, payment fraud, or arrears may result in suspension and collection actions.
								</Paragraph>
							</div>

							<Divider />

							<div id="privacy">
								<Title level={3}>7. Privacy</Title>
								<Paragraph>
									Your use is subject to our Privacy Policy. We process data to provide and protect the Services, prevent fraud, and comply with law. Do not submit personal data you are not authorized to share.
								</Paragraph>
							</div>

							<Divider />

							<div id="ip">
								<Title level={3}>8. Intellectual Property</Title>
								<Paragraph>
									All content, trademarks, and software are owned by SeaHome Net or its licensors and protected by law. You may not copy, modify, reverse engineer, or exploit the Services except as expressly permitted.
								</Paragraph>
							</div>

							<Divider />

							<div id="termination">
								<Title level={3}>9. Suspension & Termination</Title>
								<Paragraph>
									We may suspend or terminate accounts at our discretion for violations, fraud, security risks, or legal requirements. We may remove content without notice.
								</Paragraph>
							</div>

							<Divider />

							<div id="disclaimers">
								<Title level={3}>10. Disclaimers</Title>
								<Paragraph>
									THE SERVICES ARE PROVIDED “AS IS” WITHOUT WARRANTIES. WE DO NOT GUARANTEE AVAILABILITY, ACCURACY, OR APPROVAL OF ANY APPLICATION, NOR THE CONDITION OR SUITABILITY OF ANY PROPERTY.
								</Paragraph>
							</div>

							<Divider />

							<div id="liability">
								<Title level={3}>11. Limitation of Liability</Title>
								<Paragraph>
									TO THE MAXIMUM EXTENT PERMITTED BY LAW, SEAHOME NET AND ITS AFFILIATES ARE NOT LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR ANY LOSS OF DATA, PROFITS, GOODWILL, OR REPUTATION.
								</Paragraph>
							</div>

							<Divider />

							<div id="indemnity">
								<Title level={3}>12. Indemnification</Title>
								<Paragraph>
									You will indemnify and hold SeaHome Net harmless from claims arising out of your use, content, or violations of these Terms or applicable law.
								</Paragraph>
							</div>

							<Divider />

							<div id="law">
								<Title level={3}>13. Governing Law & Disputes</Title>
								<Paragraph>
									These Terms are governed by the laws of Japan. Exclusive jurisdiction and venue lie with the courts of Tokyo, Japan, unless otherwise required by law.
								</Paragraph>
							</div>

							<Divider />

							<div id="changes">
								<Title level={3}>14. Changes to Terms</Title>
								<Paragraph>
									We may modify these Terms at any time by posting an updated version. Continued use constitutes acceptance of the changes. Material changes will be communicated when required.
								</Paragraph>
							</div>

							<Divider />

							<div id="contact">
								<Title level={3}>15. Contact</Title>
								<Paragraph>
									For questions about these Terms, contact us at <Text strong>support@seahome.net</Text>.
								</Paragraph>
							</div>
						</Card>
					</Col>
				</Row>
			</div>
			</div>
			
			<Footer />
		</React.Fragment>
	);
};

export default TermsPage;




