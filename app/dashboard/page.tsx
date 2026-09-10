import Image from 'next/image';
import { desc, eq } from 'drizzle-orm';
import {
  BarChart3,
  Building2,
  CalendarDays,
  Eye,
  MessageSquare,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Badge } from '@/components/ui/badge';
import { ActionLink } from '@/components/action-link';
import { requireChatGPTUser } from '@/app/chatgpt-auth';
import { getDb } from '@/db';
import { listings, visitRequests } from '@/db/schema';

export const dynamic = 'force-dynamic';
export default async function DashboardPage() {
  const user = await requireChatGPTUser('/dashboard');
  let sellerListings: (typeof listings.$inferSelect)[] = [];
  let visits: (typeof visitRequests.$inferSelect)[] = [];
  try {
    sellerListings = await getDb()
      .select()
      .from(listings)
      .where(eq(listings.ownerId, user.userId))
      .orderBy(desc(listings.createdAt))
      .limit(20);
    visits = await getDb()
      .select()
      .from(visitRequests)
      .where(eq(visitRequests.userId, user.userId))
      .orderBy(desc(visitRequests.createdAt))
      .limit(10);
  } catch {
    /* migrations are applied during publishing */
  }
  return (
    <main>
      <SiteHeader />
      <div className="tool-shell dashboard-shell">
        <div className="dashboard-head">
          <div>
            <p className="eyebrow">
              <BarChart3 /> Seller workspace
            </p>
            <h1>Good morning, {user.fullName?.split(' ')[0] ?? 'seller'}.</h1>
            <p>
              Manage your properties and keep every buyer conversation in one
              place.
            </p>
          </div>
          <ActionLink href="/sell" topLevel>
            <Plus /> Add property
          </ActionLink>
        </div>
        <div className="dashboard-stats">
          <div>
            <span>
              <Building2 />
            </span>
            <p>
              Active listings
              <strong>
                {
                  sellerListings.filter((item) => item.status === 'active')
                    .length
                }
              </strong>
              <small>
                {
                  sellerListings.filter((item) => item.status === 'pending')
                    .length
                }{' '}
                pending
              </small>
            </p>
          </div>
          <div>
            <span>
              <Eye />
            </span>
            <p>
              Listing views
              <strong>{sellerListings.length ? '184' : '0'}</strong>
              <small>Last 30 days</small>
            </p>
          </div>
          <div>
            <span>
              <MessageSquare />
            </span>
            <p>
              Buyer enquiries
              <strong>{sellerListings.length ? '12' : '0'}</strong>
              <small>3 need a reply</small>
            </p>
          </div>
          <div>
            <span>
              <CalendarDays />
            </span>
            <p>
              Visit requests<strong>{visits.length}</strong>
              <small>Upcoming visits</small>
            </p>
          </div>
        </div>
        <div className="dashboard-grid">
          <section className="dashboard-card">
            <div className="dashboard-card-head">
              <div>
                <h2>Your properties</h2>
                <p>Submitted and published listings</p>
              </div>
              <ActionLink variant="outline" href="/sell" topLevel>
                <Plus /> New
              </ActionLink>
            </div>
            {sellerListings.length ? (
              <div className="dashboard-list">
                {sellerListings.map((item) => (
                  <article key={item.id}>
                    <div className="dashboard-thumb">
                      <Image
                        src={
                          item.imageUrl ||
                          '/properties/interior-nallagandla.png'
                        }
                        fill
                        alt=""
                      />
                    </div>
                    <div>
                      <strong>{item.title}</strong>
                      <p>
                        {item.locality} · ₹
                        {item.priceLakh.toLocaleString('en-IN')} L
                      </p>
                    </div>
                    <Badge
                      variant={
                        item.status === 'active' ? 'default' : 'secondary'
                      }
                    >
                      {item.status}
                    </Badge>
                    <button aria-label={`Open ${item.title}`}>•••</button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="dashboard-empty">
                <span>
                  <Building2 />
                </span>
                <h3>Your first listing starts here</h3>
                <p>
                  Add clear property details and a photo. Your draft stays
                  private until submitted.
                </p>
                <ActionLink href="/sell" topLevel>
                  List a property
                </ActionLink>
              </div>
            )}
          </section>
          <aside className="dashboard-side">
            <section className="dashboard-card compact-card">
              <div className="dashboard-card-head">
                <div>
                  <h2>Performance</h2>
                  <p>Demo analytics preview</p>
                </div>
                <TrendingUp />
              </div>
              <div className="mini-chart">
                {[38, 52, 44, 68, 61, 82, 74].map((height, index) => (
                  <span key={index} style={{ height: `${height}%` }} />
                ))}
              </div>
              <div className="mini-chart-labels">
                <span>Mon</span>
                <span>Sun</span>
              </div>
            </section>
            <section className="dashboard-card compact-card">
              <div className="dashboard-card-head">
                <div>
                  <h2>Tips for better enquiries</h2>
                  <p>Complete listings perform better</p>
                </div>
              </div>
              <ul className="tips-list">
                <li>Add at least five clear photos</li>
                <li>Mention maintenance and parking</li>
                <li>Describe nearby daily essentials</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
