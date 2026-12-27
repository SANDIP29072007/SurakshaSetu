-- SurakshaSetu Demo Seed Data (Clearly marked as Demo / Sandbox)

INSERT INTO roles (id, name, description) VALUES
  ('11111111-1111-1111-1111-111111111101', 'CUSTOMER', 'Policyholder or family member'),
  ('11111111-1111-1111-1111-111111111102', 'AGENT', 'Insurance advisor / field agent'),
  ('11111111-1111-1111-1111-111111111103', 'OPS', 'Operations & claims review officer'),
  ('11111111-1111-1111-1111-111111111104', 'ADMIN', 'Super administrator')
ON CONFLICT (name) DO NOTHING;

-- Demo Users (Demo OTP is 123456 in sandbox mode; password_hash is scrypt placeholder for demo accounts)
INSERT INTO users (id, phone, email, role_id, preferred_language) VALUES
  ('22222222-2222-2222-2222-222222222201', '+919876543210', 'ramesh.demo@surakshasetu.in', '11111111-1111-1111-1111-111111111101', 'hi'),
  ('22222222-2222-2222-2222-222222222202', '+919876543211', 'priya.demo@surakshasetu.in', '11111111-1111-1111-1111-111111111101', 'gu'),
  ('22222222-2222-2222-2222-222222222203', '+919811112222', 'rajesh.agent@surakshasetu.in', '11111111-1111-1111-1111-111111111102', 'hi'),
  ('22222222-2222-2222-2222-222222222204', '+919811113333', 'vikram.agent@surakshasetu.in', '11111111-1111-1111-1111-111111111102', 'hi'),
  ('22222222-2222-2222-2222-222222222205', '+919822224444', 'ananya.ops@surakshasetu.in', '11111111-1111-1111-1111-111111111103', 'en'),
  ('22222222-2222-2222-2222-222222222206', '+919833335555', 'admin@surakshasetu.in', '11111111-1111-1111-1111-111111111104', 'en')
ON CONFLICT (phone) DO NOTHING;

INSERT INTO user_profiles (user_id, full_name, occupation, monthly_income_inr, state, district, pincode, kyc_verified) VALUES
  ('22222222-2222-2222-2222-222222222201', 'Ramesh Kumar', 'Delivery Partner', 18000, 'Uttar Pradesh', 'Varanasi', '221001', TRUE),
  ('22222222-2222-2222-2222-222222222202', 'Priya Patel', 'Tailoring & Home Business', 15000, 'Gujarat', 'Surat', '395003', TRUE),
  ('22222222-2222-2222-2222-222222222203', 'Rajesh Sharma', 'Insurance Advisor', 45000, 'Uttar Pradesh', 'Varanasi', '221002', TRUE),
  ('22222222-2222-2222-2222-222222222204', 'Vikram Mehta', 'Insurance Advisor', 30000, 'Gujarat', 'Ahmedabad', '380001', FALSE),
  ('22222222-2222-2222-2222-222222222205', 'Ananya Verma', 'Claims & Ops Officer', 65000, 'Maharashtra', 'Mumbai', '400001', TRUE),
  ('22222222-2222-2222-2222-222222222206', 'Siddharth Rao', 'Platform Administrator', 120000, 'Maharashtra', 'Mumbai', '400001', TRUE)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO family_members (user_id, full_name, relationship, age, is_dependent) VALUES
  ('22222222-2222-2222-2222-222222222201', 'Sunita Devi', 'Spouse', 31, TRUE),
  ('22222222-2222-2222-2222-222222222201', 'Aarav Kumar', 'Son', 7, TRUE),
  ('22222222-2222-2222-2222-222222222201', 'Kamla Devi', 'Mother', 61, TRUE);

-- Demo Agents
INSERT INTO agents (id, user_id, agent_code, full_name, registered_phone, authorized_region, license_number, status, last_verified_at) VALUES
  ('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222203', 'AGT-UP-1042', 'Rajesh Sharma', '+919811112222', 'Varanasi & Purvanchal, UP', 'IRDAI-DEMO-1042', 'verified', NOW()),
  ('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222204', 'AGT-GJ-2088', 'Vikram Mehta', '+919811113333', 'Ahmedabad Urban, GJ', 'IRDAI-DEMO-2088', 'suspended', NOW() - INTERVAL '14 days')
ON CONFLICT (agent_code) DO NOTHING;

INSERT INTO agent_qr_tokens (agent_id, token, signature_hmac, is_active) VALUES
  ('33333333-3333-3333-3333-333333333301', 'SS-QR-RAJESH-1042', 'demo-hmac-rajesh-1042', TRUE),
  ('33333333-3333-3333-3333-333333333302', 'SS-QR-VIKRAM-2088', 'demo-hmac-vikram-2088', TRUE)
ON CONFLICT (token) DO NOTHING;

-- Demo Insurance Products (Educational illustrations)
INSERT INTO insurance_products (id, code, name, category, description, min_monthly_premium_inr, min_sum_assured_inr, max_sum_assured_inr, policy_term_years, grace_period_days, exclusions, is_demo_illustration) VALUES
  ('44444444-4444-4444-4444-444444444401', 'SARAL-SURAKSHA-90', 'Saral Micro Term Illustration', 'micro_term', 'Educational micro-term protection illustration designed for gig workers and daily-wage earners (approx. ₹3/day illustration).', 90, 200000, 500000, 10, 30, '["Suicide within first 12 months (standard clause)", "Undisclosed pre-existing terminal illness"]', TRUE),
  ('44444444-4444-4444-4444-444444444402', 'PARIVAR-KAVACH-150', 'Parivar Kavach Term Illustration', 'term', 'Educational family protection illustration with higher sum assured (approx. ₹5/day illustration).', 150, 500000, 1500000, 15, 30, '["Suicide within first 12 months", "Hazardous adventure sports unless declared"]', TRUE),
  ('44444444-4444-4444-4444-444444444403', 'SHRAMIK-ACCIDENT-60', 'Shramik Suraksha Rider Illustration', 'accident', 'Educational accidental death & disability illustration for drivers and delivery partners.', 60, 300000, 1000000, 5, 15, '["Self-inflicted injury", "Driving under intoxication"]', TRUE)
ON CONFLICT (code) DO NOTHING;

-- Demo Policies
INSERT INTO policies (id, policy_number, customer_id, agent_id, product_id, sum_assured_inr, premium_amount_inr, payment_frequency, status, start_date, expiry_date, next_due_date, is_demo) VALUES
  ('55555555-5555-5555-5555-555555555501', 'SS-DEMO-2025-8841', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', '44444444-4444-4444-4444-444444444402', 1000000, 150, 'monthly', 'active', '2025-01-15', '2040-01-15', (CURRENT_DATE + INTERVAL '12 days')::date, TRUE),
  ('55555555-5555-5555-5555-555555555502', 'SS-DEMO-2024-3109', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', '44444444-4444-4444-4444-444444444401', 300000, 90, 'monthly', 'grace_period', '2024-06-01', '2034-06-01', (CURRENT_DATE - INTERVAL '6 days')::date, TRUE)
ON CONFLICT (policy_number) DO NOTHING;

INSERT INTO policy_nominees (policy_id, full_name, relationship, allocation_pct, phone) VALUES
  ('55555555-5555-5555-5555-555555555501', 'Sunita Devi', 'Spouse', 100, '+919876543219')
ON CONFLICT DO NOTHING;

-- Demo Claims
INSERT INTO claims (id, claim_ref, policy_id, claimant_user_id, deceased_name, date_of_death, death_cert_reg_no, issuing_authority, claimant_verified_data, status, fraud_flags, insurer_mode, submitted_at) VALUES
  ('66666666-6666-6666-6666-666666666601', 'CLM-DEMO-2026-019', '55555555-5555-5555-5555-555555555502', '22222222-2222-2222-2222-222222222201', 'Mohan Lal (Sample)', '2026-11-18', 'UP-VNS-DC-2026-4412', 'Varanasi Nagar Nigam', TRUE, 'under_review', '[{"code":"EARLY_DURATION","label":"Policy duration under 3 years — standard verification recommended"}]'::jsonb, 'sandbox', NOW() - INTERVAL '3 days')
ON CONFLICT (claim_ref) DO NOTHING;

-- Approved Knowledge Base Documents
INSERT INTO knowledge_base_documents (slug, title, category, language, content, approved) VALUES
  ('term-insurance-basics', 'What is Term Life Insurance', 'basics', 'en', 'Term life insurance provides financial protection to your family (nominee) for a fixed number of years (policy term). If the insured person passes away during the policy term, the nominee receives the sum assured, subject to policy terms and conditions. There is no maturity payout if you survive the term in a pure term plan.', TRUE),
  ('grace-period-rules', 'Grace Period and Policy Lapse', 'servicing', 'en', 'A grace period is the extra time (typically 15 to 30 days depending on payment frequency) after the premium due date during which you can pay your overdue premium without losing coverage. If unpaid after the grace period, the policy may lapse and require revival per insurer rules.', TRUE),
  ('claim-process-guide', 'How Life Insurance Claims Work', 'claims', 'en', 'To start a claim, the nominee submits the death certificate, policy number, claimant ID, and bank details. The insurer verifies the documents before making any decision. SurakshaSetu assists with document reading and tracking, and never approves or rejects claims automatically.', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- WhatsApp Templates
INSERT INTO whatsapp_templates (template_key, language, body_text, status) VALUES
  ('welcome_menu_hi', 'hi', 'Namaste! Main SurakshaSetu hoon. Aap apni policy ki jaankari Hindi, Gujarati ya Bhojpuri mein le sakte hain.\n1. Insurance samjhein\n2. Insurance options dekhein\n3. Agent verify karein\n4. Policy status dekhein\n5. Premium reminder\n6. Claim shuru karein\n7. Human support', 'approved'),
  ('premium_due_reminder_hi', 'hi', 'SurakshaSetu Reminder: Aapki policy {{policy_number}} ka ₹{{amount}} premium {{due_date}} ko due hai. Samay par bhugtan karke apna suraksha kavach chalu rakhein.', 'approved')
ON CONFLICT (template_key) DO NOTHING;

