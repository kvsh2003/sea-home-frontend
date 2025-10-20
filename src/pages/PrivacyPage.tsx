import React from 'react';
import { useTranslation } from 'react-i18next';
import { Typography, Card, Row, Col, Divider, Anchor, Alert } from 'antd';
import Footer from '../components/Footer';

const { Title, Paragraph, Text } = Typography;

const PrivacyPage: React.FC = () => {
	const { t } = useTranslation();
	
	return (
		<React.Fragment>
			<div style={{ background: '#f5f7fb', minHeight: '100vh' }}>
			<div style={{
				background: 'linear-gradient(135deg, #13c2c2 0%, #1890ff 100%)',
				color: 'white',
				padding: '64px 0'
			}}>
				<div className="page-container" style={{ padding: '0 20px' }}>
					<Title level={1} style={{ color: 'white', marginBottom: 8 }}>{t('privacy.title')}</Title>
					<Paragraph style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.05rem', margin: 0 }}>
						{t('privacy.subtitle')}
					</Paragraph>
				</div>
			</div>

			<div className="page-container" style={{ padding: '32px 20px' }}>
				<Row gutter={[24, 24]}>
					<Col xs={24} lg={6}>
						<Card style={{ borderRadius: 12 }}>
							<Title level={4} style={{ marginBottom: 12 }}>{t('privacy.contents')}</Title>
							<Anchor affix={false} items={[
								{ key: 'scope', href: '#scope', title: '1. Scope' },
								{ key: 'data', href: '#data', title: '2. Data We Collect' },
								{ key: 'use', href: '#use', title: '3. How We Use Data' },
								{ key: 'legal', href: '#legal', title: '4. Legal Bases' },
								{ key: 'share', href: '#share', title: '5. Sharing & Transfers' },
								{ key: 'retention', href: '#retention', title: '6. Retention' },
								{ key: 'security', href: '#security', title: '7. Security' },
								{ key: 'rights', href: '#rights', title: '8. Your Rights' },
								{ key: 'cookies', href: '#cookies', title: '9. Cookies' },
								{ key: 'children', href: '#children', title: '10. Children' },
								{ key: 'changes', href: '#changes', title: '11. Changes' },
								{ key: 'contact', href: '#contact', title: '12. Contact' },
							]} />
						</Card>
					</Col>
					<Col xs={24} lg={18}>
						<Card style={{ borderRadius: 12, boxShadow: '0 6px 24px rgba(0,0,0,0.08)' }}>
							<Alert
								message="We take privacy seriously"
								description="We only collect what we need to provide and protect our services, and we never sell personal data."
								type="info"
								showIcon
								style={{ marginBottom: 16 }}
							/>

							<div id="scope">
								<Title level={3}>1. Scope</Title>
								<Paragraph>
									This policy applies to the SeaHome Net website, applications, and services (collectively, the “Services”).
								</Paragraph>
							</div>

							<Divider />

							<div id="data">
								<Title level={3}>2. Data We Collect</Title>
								<Paragraph>
									We collect: account data (name, email, password hash), contact data (phone), application details and documents you upload, usage and device data (logs, IP, cookies), and communications (support/chat).
								</Paragraph>
							</div>

							<Divider />

							<div id="use">
								<Title level={3}>3. How We Use Data</Title>
								<Paragraph>
									To provide the Services (accounts, listings, applications), communicate, personalize content, secure and prevent fraud, comply with law, and improve our platform. We do not sell personal information.
								</Paragraph>
							</div>

							<Divider />

							<div id="legal">
								<Title level={3}>4. Legal Bases</Title>
								<Paragraph>
									We rely on consent (e.g., marketing), contract performance (account/service delivery), legal obligations, and legitimate interests (security, analytics) where appropriate.
								</Paragraph>
							</div>

							<Divider />

							<div id="share">
								<Title level={3}>5. Sharing & Transfers</Title>
								<Paragraph>
									We share with service providers (hosting, analytics, email), property partners (only as needed for your applications), and authorities where legally required. International transfers include safeguards (e.g., SCCs) where applicable.
								</Paragraph>
							</div>

							<Divider />

							<div id="retention">
								<Title level={3}>6. Retention</Title>
								<Paragraph>
									We retain data only as long as necessary for the purposes above and to comply with legal obligations. We apply strict deletion schedules to documents and sensitive data.
								</Paragraph>
							</div>

							<Divider />

							<div id="security">
								<Title level={3}>7. Security</Title>
								<Paragraph>
									We implement technical and organizational measures including encryption in transit, access controls, logging, and regular reviews. No method is 100% secure; report issues to security@seahome.net.
								</Paragraph>
							</div>

							<Divider />

							<div id="rights">
								<Title level={3}>8. Your Rights</Title>
								<Paragraph>
									Subject to law, you may request access, correction, deletion, restriction, objection, and portability. You can withdraw consent at any time where processing is based on consent.
								</Paragraph>
							</div>

							<Divider />

							<div id="cookies">
								<Title level={3}>9. Cookies</Title>
								<Paragraph>
									We use cookies and similar technologies for essential functions, analytics, and personalization. You can manage preferences via your browser and our cookie banner where available.
								</Paragraph>
							</div>

							<Divider />

							<div id="children">
								<Title level={3}>10. Children</Title>
								<Paragraph>
									Our Services are not directed to children under 16. We do not knowingly collect data from children. If you believe we have, contact us to delete it.
								</Paragraph>
							</div>

							<Divider />

							<div id="changes">
								<Title level={3}>11. Changes</Title>
								<Paragraph>
									We may update this policy; the updated version applies upon posting. We will notify you of material changes when required by law.
								</Paragraph>
							</div>

							<Divider />

							<div id="contact">
								<Title level={3}>12. Contact</Title>
								<Paragraph>
									Contact us at <Text strong>privacy@seahome.net</Text> for privacy inquiries.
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

export default PrivacyPage;




