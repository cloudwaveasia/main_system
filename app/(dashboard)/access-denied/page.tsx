'use client';

import { useSearchParams } from 'next/navigation';
import { Lock } from 'lucide-react';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from '@/components/ui/empty';

export default function AccessDeniedPage() {
  const searchParams = useSearchParams();
  const from = searchParams.get('from');

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex min-h-[calc(100vh-12rem)] flex-col items-center justify-center gap-4 py-4 md:gap-6 md:py-6">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Lock className="text-destructive" />
              </EmptyMedia>
              <EmptyTitle>Access Denied</EmptyTitle>
              <EmptyDescription>
                You don&apos;t have permission to access{from ? ` "${from}"` : ' this page'}. Contact your administrator if you believe this is an error.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent />
          </Empty>
        </div>
      </div>
    </div>
  );
}
