import { Spinner, Row, Col } from "react-bootstrap";

export default function LoadingSpinner({ text = "Loading..." }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <Spinner
        animation="border"
        role="status"
        style={{ width: "2.5rem", height: "2.5rem", color: "var(--brand-orange)" }}
      />
      <p className="mt-3 mb-0 fw-medium text-muted-sm">{text}</p>
    </div>
  );
}

export function CardSkeletonGrid({ count = 4 }) {
  return (
    <Row className="g-4">
      {Array.from({ length: count }).map((_, i) => (
        <Col key={i} xs={12} sm={6} lg={3}>
          <div className="tasty-skeleton-card">
            <div className="tasty-skeleton-img" />
            <div className="p-3 d-flex flex-column gap-2">
              <div className="tasty-skeleton-line" style={{ width: "75%" }} />
              <div className="tasty-skeleton-line-sm" />
              <div className="tasty-skeleton-btn mt-1" />
            </div>
          </div>
        </Col>
      ))}
    </Row>
  );
}
