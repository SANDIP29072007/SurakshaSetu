-- Row-Level Security (RLS) Policies for Supabase / PostgreSQL
-- Note: NestJS API connects with a service role and enforces fine-grained RBAC + audit logging.
-- Enabling RLS protects direct Supabase PostgREST access.

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE policy_nominees ENABLE ROW LEVEL SECURITY;
ALTER TABLE claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE claim_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;

-- Baseline Supabase auth.uid() policies (for direct client queries if enabled)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'uid') THEN
    CREATE POLICY customer_own_profile ON user_profiles FOR SELECT USING (user_id = auth.uid());
    CREATE POLICY customer_own_policies ON policies FOR SELECT USING (customer_id = auth.uid());
    CREATE POLICY customer_own_claims ON claims FOR SELECT USING (claimant_user_id = auth.uid());
    CREATE POLICY customer_own_notifications ON notifications FOR SELECT USING (user_id = auth.uid());
  END IF;
END $$;

