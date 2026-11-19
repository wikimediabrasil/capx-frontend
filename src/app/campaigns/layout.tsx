import { Providers } from '@/app/(auth)/providers';
import BaseWrapper from '@/components/BaseWrapper';

export default function CampaignsLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <BaseWrapper>
        <div className="flex flex-col min-h-screen">
          <main className="flex-grow">{children}</main>
        </div>
      </BaseWrapper>
    </Providers>
  );
}
