import { PagePlaceholder } from "@/components/layout/page-placeholder";
import { routeLabels } from "@/lib/navigation";

type SectionPageProps = {
  params: Promise<{ section: string }>;
};

export default async function SectionPage({ params }: SectionPageProps) {
  const { section } = await params;
  const title = routeLabels[section] ?? "Trang quản trị";

  return (
    <PagePlaceholder
      title={title}
      description="Đây là vùng nội dung dành cho trang này. Các chức năng sẽ được triển khai theo từng bước."
    />
  );
}
