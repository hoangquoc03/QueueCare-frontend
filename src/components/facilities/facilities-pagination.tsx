"use client";

import { Pagination } from "@/components/shared";

type FacilitiesPaginationProps = {
  page: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

export function FacilitiesPagination(props: FacilitiesPaginationProps) {
  return <Pagination {...props} itemLabel="cơ sở y tế" />;
}
