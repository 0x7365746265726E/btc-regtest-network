use axum::{http::StatusCode, Json};
use serde::Serialize;

#[derive(Serialize)]
pub struct ApiError {
    pub error: String,
}

pub type ApiErrorResponse = (StatusCode, Json<ApiError>);

pub type ApiResult<T> = Result<T, ApiErrorResponse>;

pub fn err_response(status: StatusCode, msg: impl ToString) -> ApiErrorResponse {
    (
        status,
        Json(ApiError {
            error: msg.to_string(),
        }),
    )
}
