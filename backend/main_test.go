package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestRoutes(t *testing.T) {
	dir := t.TempDir()
	if err := os.WriteFile(filepath.Join(dir, "index.html"), []byte("<h1>Calculator</h1>"), 0o600); err != nil {
		t.Fatal(err)
	}
	tests := []struct {
		name, staticDir, method, path string
		wantStatus                    int
		wantBody                      string
	}{
		{"API", dir, http.MethodPost, "/api/v1/calculations", 200, `"result":"3"`},
		{"frontend", dir, http.MethodGet, "/", 200, "Calculator"},
		{"no frontend", "", http.MethodGet, "/", 404, ""},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			response := httptest.NewRecorder()
			body := strings.NewReader(`{"operation":"add","operands":["1","2"]}`)
			routes(tt.staticDir).ServeHTTP(response, httptest.NewRequest(tt.method, tt.path, body))
			if response.Code != tt.wantStatus || !strings.Contains(response.Body.String(), tt.wantBody) {
				t.Errorf("got %d %q", response.Code, response.Body)
			}
		})
	}
}
