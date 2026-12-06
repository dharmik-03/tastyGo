import { Pagination } from "react-bootstrap";

export default function PagePagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="d-flex justify-content-center mt-5">
      <Pagination className="tasty-pagination mb-0">
        <Pagination.Prev
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        />
        {Array.from({ length: totalPages }).map((_, idx) => {
          const pageNum = idx + 1;
          return (
            <Pagination.Item
              key={pageNum}
              active={page === pageNum}
              onClick={() => onPageChange(pageNum)}
            >
              {pageNum}
            </Pagination.Item>
          );
        })}
        <Pagination.Next
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        />
      </Pagination>
    </div>
  );
}
