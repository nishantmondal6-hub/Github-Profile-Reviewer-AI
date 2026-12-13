import { useLocation } from "react-router-dom";

function ReviewPage() {
    const location = useLocation();
    const review = location.state?.review;

    return (
        <div className="review-page">
            <span className="dw">
                <h1>AI Profile Review</h1>
            </span>
            <p className="ai-response">{review}</p>
        </div>
    );
}

export default ReviewPage;