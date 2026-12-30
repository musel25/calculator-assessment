package calculator

import (
	"errors"
	"strings"
	"testing"
	"time"
)

func TestCalculate(t *testing.T) {
	tests := []struct {
		operation Operation
		operands  []string
		want      string
	}{
		{Add, []string{"12", "30"}, "42"},
		{Add, []string{"0.1", "0.2"}, "0.3"},
		{Subtract, []string{"12", "30"}, "-18"},
		{Subtract, []string{"5", "5"}, "0"},
		{Multiply, []string{"345", "1.08"}, "372.6"},
		{Multiply, []string{"-0", "5"}, "0"},
		{Divide, []string{"84", "12"}, "7"},
		{Divide, []string{"1", "3"}, "0.3333333333333333333333333333333333"},
		{Power, []string{"2", "10"}, "1024"},
		{Power, []string{"2", "-1"}, "0.5"},
		{Power, []string{"9", "0.5"}, "3"},
		{Power, []string{"-2", "3"}, "-8"},
		{Power, []string{"0", "0"}, "1"},
		{Power, []string{"0", "5"}, "0"},
		{SquareRoot, []string{"144"}, "12"},
		{SquareRoot, []string{"0"}, "0"},
		{SquareRoot, []string{"2"}, "1.414213562373095048801688724209698"},
		{Percentage, []string{"15"}, "0.15"},
		{Percentage, []string{"10", "200"}, "20"},
		{Add, []string{"1000000", "0"}, "1000000"},
		{Add, []string{"0e-90000", "1"}, "1"},
		{Multiply, []string{"1e+20", "1e20"}, "1e+40"},
		{Divide, []string{"1", "1E40"}, "1e-40"},
	}
	for _, tt := range tests {
		t.Run(string(tt.operation)+" "+strings.Join(tt.operands, " "), func(t *testing.T) {
			got, err := Calculate(tt.operation, tt.operands)
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got != tt.want {
				t.Errorf("got %s, want %s", got, tt.want)
			}
		})
	}
}

func TestCalculateErrors(t *testing.T) {
	tests := []struct {
		name      string
		operation Operation
		operands  []string
		want      error
	}{
		{"division by zero", Divide, []string{"1", "0"}, ErrDivisionByZero},
		{"zero divided by zero", Divide, []string{"0", "0.0"}, ErrDivisionByZero},
		{"zero to a negative power", Power, []string{"0", "-1"}, ErrDivisionByZero},
		{"negative square root", SquareRoot, []string{"-1"}, ErrNegativeSquareRoot},
		{"negative base with a fraction as exponent", Power, []string{"-8", "0.5"}, ErrUndefinedPower},
		{"too large", Power, []string{"10", "999"}, ErrOutOfRange},
		{"too small", Power, []string{"10", "-999"}, ErrOutOfRange},
		{"operand too large", Add, []string{"1e999999999", "1"}, ErrOutOfRange},
		{"zero with a huge exponent", Add, []string{"0e-999999999", "1"}, ErrOutOfRange},
		{"exponent that does not fit in an integer", Add, []string{"1e99999999999999999999", "1"}, ErrOutOfRange},
		{"unknown operation", "modulo", []string{"1", "2"}, ErrUnknownOperation},
		{"no operands", Add, nil, ErrOperandCount},
		{"one operand too few", Add, []string{"1"}, ErrOperandCount},
		{"one operand too many", SquareRoot, []string{"1", "2"}, ErrOperandCount},
		{"empty", Add, []string{"", "1"}, ErrInvalidOperand},
		{"word", Add, []string{"one", "1"}, ErrInvalidOperand},
		{"NaN", Add, []string{"NaN", "1"}, ErrInvalidOperand},
		{"infinity", Add, []string{"Infinity", "1"}, ErrInvalidOperand},
		{"partial number", Add, []string{"3.", "1"}, ErrInvalidOperand},
		{"thousands separator", Add, []string{"1,000", "1"}, ErrInvalidOperand},
		{"too many characters", Add, []string{strings.Repeat("9", 101), "1"}, ErrInvalidOperand},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Calculate(tt.operation, tt.operands)
			if !errors.Is(err, tt.want) {
				t.Errorf("got %q and error %v, want error %v", got, err, tt.want)
			}
		})
	}
}

// A request must not keep the processor busy, whatever the numbers are.
func TestCalculateIsFast(t *testing.T) {
	tests := [][]string{
		{"1.000000000000000000000000001", "999999999999999"},
		{"1.0000001", "1e300"},
		{"2", "1e300"},
		{"0.5", "1e300"},
		{"1e-300", "0.000000000000001"},
		{"999999999999999", "0.333333333333333333"},
		{"-1", "1e300"},
	}
	for _, operands := range tests {
		start := time.Now()
		result, err := Calculate(Power, operands)
		if elapsed := time.Since(start); elapsed > 200*time.Millisecond {
			t.Errorf("%v took %v", operands, elapsed)
		}
		t.Log(operands, result, err)
	}
}
