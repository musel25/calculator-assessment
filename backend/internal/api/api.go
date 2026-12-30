// Package api offers the calculator over HTTP.
package api

import (
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"

	"github.com/musel25/calculator-assessment/backend/internal/calculator"
)

const maxBodyBytes = 4 << 10

type request struct {
	Operation calculator.Operation `json:"operation"`
	Operands  []string             `json:"operands"`
}

type successBody struct {
	Result string `json:"result"`
}

type errorBody struct {
	Error errorDetail `json:"error"`
}

type errorDetail struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

// NewHandler answers POST /api/v1/calculations.
func NewHandler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/v1/calculations", calculate)
	return mux
}

func calculate(w http.ResponseWriter, r *http.Request) {
	req, err := decode(w, r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "INVALID_REQUEST",
			`the body must be JSON such as {"operation":"add","operands":["1","2"]}`)
		return
	}
	result, err := calculator.Calculate(req.Operation, req.Operands)
	if err != nil {
		writeCalculationError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, successBody{Result: result})
}

func decode(w http.ResponseWriter, r *http.Request) (request, error) {
	var req request
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBodyBytes))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&req); err != nil {
		return req, err
	}
	if _, err := decoder.Token(); !errors.Is(err, io.EOF) {
		return req, errors.New("the body has more than one value")
	}
	return req, nil
}

// writeCalculationError uses 400 for a request that is wrong, and 422 for a correct request that has no answer.
func writeCalculationError(w http.ResponseWriter, err error) {
	var known *calculator.Error
	if !errors.As(err, &known) {
		slog.Error("calculation failed", "error", err)
		writeError(w, http.StatusInternalServerError, "INTERNAL", "the calculation failed")
		return
	}
	status := http.StatusUnprocessableEntity
	switch known {
	case calculator.ErrUnknownOperation, calculator.ErrOperandCount, calculator.ErrInvalidOperand:
		status = http.StatusBadRequest
	}
	writeError(w, status, known.Code, known.Message)
}

func writeError(w http.ResponseWriter, status int, code, message string) {
	writeJSON(w, status, errorBody{errorDetail{code, message}})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		slog.Warn("response not sent", "error", err)
	}
}
