package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestCalculations(t *testing.T) {
	tests := []struct {
		name       string
		body       string
		wantStatus int
		wantResult string
		wantCode   string
	}{
		{"answers", `{"operation":"multiply","operands":["345","1.08"]}`, 200, "372.6", ""},
		{"division by zero", `{"operation":"divide","operands":["1","0"]}`, 422, "", "DIVISION_BY_ZERO"},
		{"square root of a negative number", `{"operation":"sqrt","operands":["-1"]}`, 422, "", "NEGATIVE_SQUARE_ROOT"},
		{"not a number", `{"operation":"add","operands":["one","1"]}`, 400, "", "INVALID_OPERAND"},
		{"unknown operation", `{"operation":"modulo","operands":["1","2"]}`, 400, "", "UNKNOWN_OPERATION"},
		{"missing operand", `{"operation":"add","operands":["1"]}`, 400, "", "WRONG_OPERAND_COUNT"},
		{"empty body", ``, 400, "", "INVALID_REQUEST"},
		{"not JSON", `1 + 1`, 400, "", "INVALID_REQUEST"},
		{"number and not text", `{"operation":"add","operands":[1,2]}`, 400, "", "INVALID_REQUEST"},
		{"unknown field", `{"operation":"add","numbers":["1","2"]}`, 400, "", "INVALID_REQUEST"},
		{"two objects", `{"operation":"add","operands":["1","2"]}{}`, 400, "", "INVALID_REQUEST"},
		{"too large", `{"operation":"add","operands":["` + strings.Repeat("1", maxBodyBytes) + `"]}`, 400, "", "INVALID_REQUEST"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			response := send(http.MethodPost, "/api/v1/calculations", tt.body)

			if response.Code != tt.wantStatus {
				t.Errorf("got status %d, want %d", response.Code, tt.wantStatus)
			}
			if got := response.Header().Get("Content-Type"); got != "application/json" {
				t.Errorf("got content type %q", got)
			}
			var body struct {
				Result string
				Error  struct{ Code, Message string }
			}
			if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
				t.Fatalf("the response is not JSON: %v", err)
			}
			if body.Result != tt.wantResult || body.Error.Code != tt.wantCode {
				t.Errorf("got %+v, want result %q and code %q", body, tt.wantResult, tt.wantCode)
			}
			if tt.wantCode != "" && body.Error.Message == "" {
				t.Error("the error has no message")
			}
		})
	}
}

func TestOtherRequests(t *testing.T) {
	if got := send(http.MethodGet, "/api/v1/calculations", "").Code; got != http.StatusMethodNotAllowed {
		t.Errorf("GET: got status %d", got)
	}
	if got := send(http.MethodPost, "/api/v1/unknown", "{}").Code; got != http.StatusNotFound {
		t.Errorf("unknown path: got status %d", got)
	}
}

func send(method, path, body string) *httptest.ResponseRecorder {
	response := httptest.NewRecorder()
	NewHandler().ServeHTTP(response, httptest.NewRequest(method, path, strings.NewReader(body)))
	return response
}
