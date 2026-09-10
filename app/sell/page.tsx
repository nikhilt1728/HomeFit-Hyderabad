import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { SellerForm } from '@/components/seller-form';
import { requireChatGPTUser } from '@/app/chatgpt-auth';

export const dynamic = 'force-dynamic';
export default async function SellPage() {
  const user = await requireChatGPTUser('/sell');
  return (
    <main>
      <SiteHeader />
      <div className="tool-shell">
        <SellerForm sellerName={user.fullName ?? user.email} />
      </div>
      <SiteFooter />
    </main>
  );
}
