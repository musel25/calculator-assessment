// Package calculator does exact decimal arithmetic on numbers that arrive as text.
package calculator

import (
	"errors"
	"regexp"

	"github.com/cockroachdb/apd/v3"
)

// Operation is the name of a calculation.
type Operation string

const (
	Add        Operation = "add"
	Subtract   Operation = "subtract"
	Multiply   Operation = "multiply"
	Divide     Operation = "divide"
	Power      Operation = "power"
	SquareRoot Operation = "sqrt"
	Percentage Operation = "percentage"
)

// Error is a reason why there is no answer. Clients can rely on the code.
type Error struct {
	Code    string
	Message string
}

func (e *Error) Error() string { return e.Message }

var (
	ErrUnknownOperation   = &Error{"UNKNOWN_OPERATION", "unknown operation"}
	ErrOperandCount       = &Error{"WRONG_OPERAND_COUNT", "wrong number of operands"}
	ErrInvalidOperand     = &Error{"INVALID_OPERAND", "an operand is not a decimal number"}
	ErrDivisionByZero     = &Error{"DIVISION_BY_ZERO", "division by zero"}
	ErrNegativeSquareRoot = &Error{"NEGATIVE_SQUARE_ROOT", "a negative number has no real square root"}
	ErrUndefinedPower     = &Error{"UNDEFINED_POWER", "a negative number to a fractional power has no real answer"}
	ErrOutOfRange         = &Error{"OUT_OF_RANGE", "a number is too large or too small"}
)

const (
	// precision is the number of significant digits in an answer, as in IEEE 754 decimal128.
	precision = 34
	// maxExponent limits the size of all numbers: from 1e-300 to 1e300.
	maxExponent = 300
	// maxPlainExponent is the largest exponent that an answer shows as plain digits.
	maxPlainExponent = 30
	// maxOperandLength leaves room for every answer, so that an answer can be the next operand.
	maxOperandLength = 100
)

var number = regexp.MustCompile(`^-?\d+(\.\d+)?([eE][+-]?\d+)?$`)

// operations gives the function for each operation, and how many operands it accepts.
var operations = map[Operation]struct {
	min, max int
	run      func(ctx *apd.Context, result *apd.Decimal, operands []*apd.Decimal) error
}{
	Add: {2, 2, func(ctx *apd.Context, result *apd.Decimal, n []*apd.Decimal) error {
		_, err := ctx.Add(result, n[0], n[1])
		return err
	}},
	Subtract: {2, 2, func(ctx *apd.Context, result *apd.Decimal, n []*apd.Decimal) error {
		_, err := ctx.Sub(result, n[0], n[1])
		return err
	}},
	Multiply: {2, 2, func(ctx *apd.Context, result *apd.Decimal, n []*apd.Decimal) error {
		_, err := ctx.Mul(result, n[0], n[1])
		return err
	}},
	Divide:     {2, 2, divide},
	Power:      {2, 2, power},
	SquareRoot: {1, 1, squareRoot},
	Percentage: {1, 2, percentage},
}

// Calculate applies the operation to the operands. Operands and answer are decimal numbers such as "-1.5" or "2e+40".
func Calculate(operation Operation, operands []string) (string, error) {
	op, ok := operations[operation]
	if !ok {
		return "", ErrUnknownOperation
	}
	if len(operands) < op.min || len(operands) > op.max {
		return "", ErrOperandCount
	}
	numbers := make([]*apd.Decimal, len(operands))
	for i, operand := range operands {
		n, err := parse(operand)
		if err != nil {
			return "", err
		}
		numbers[i] = n
	}

	var result apd.Decimal
	if err := op.run(apd.BaseContext.WithPrecision(precision), &result, numbers); err != nil {
		if known := (*Error)(nil); errors.As(err, &known) {
			return "", known
		}
		// The special cases are handled, so the decimal library can only report a number that is too large or too small.
		return "", ErrOutOfRange
	}
	return format(&result)
}

func divide(ctx *apd.Context, result *apd.Decimal, n []*apd.Decimal) error {
	if n[1].IsZero() {
		return ErrDivisionByZero
	}
	_, err := ctx.Quo(result, n[0], n[1])
	return err
}

func power(ctx *apd.Context, result *apd.Decimal, n []*apd.Decimal) error {
	base, exponent := n[0], n[1]
	switch {
	case exponent.IsZero():
		result.SetInt64(1)
		return nil
	case base.IsZero() && exponent.Negative:
		return ErrDivisionByZero
	case base.Negative && !isInteger(exponent):
		return ErrUndefinedPower
	}
	_, err := ctx.Pow(result, base, exponent)
	return err
}

func squareRoot(ctx *apd.Context, result *apd.Decimal, n []*apd.Decimal) error {
	if n[0].Negative && !n[0].IsZero() {
		return ErrNegativeSquareRoot
	}
	_, err := ctx.Sqrt(result, n[0])
	return err
}

// percentage gives n percent, or n percent of a second number.
func percentage(ctx *apd.Context, result *apd.Decimal, n []*apd.Decimal) error {
	if _, err := ctx.Quo(result, n[0], apd.New(100, 0)); err != nil {
		return err
	}
	if len(n) == 1 {
		return nil
	}
	_, err := ctx.Mul(result, result, n[1])
	return err
}

func isInteger(n *apd.Decimal) bool {
	var reduced apd.Decimal
	reduced.Reduce(n)
	return reduced.Exponent >= 0
}

func parse(text string) (*apd.Decimal, error) {
	if len(text) > maxOperandLength || !number.MatchString(text) {
		return nil, ErrInvalidOperand
	}
	n, _, err := apd.NewFromString(text)
	if err != nil || !inRange(n) {
		return nil, ErrOutOfRange
	}
	return n, nil
}

func format(n *apd.Decimal) (string, error) {
	if n.IsZero() {
		return "0", nil
	}
	if n.Form != apd.Finite || !inRange(n) {
		return "", ErrOutOfRange
	}
	n.Reduce(n)
	if e := adjustedExponent(n); e < -maxPlainExponent || e > maxPlainExponent {
		return n.Text('e'), nil
	}
	return n.Text('f'), nil
}

func inRange(n *apd.Decimal) bool {
	e := adjustedExponent(n)
	return n.IsZero() || (e >= -maxExponent && e <= maxExponent)
}

// adjustedExponent is the exponent of the first digit: 2 for 345, and -3 for 0.001.
func adjustedExponent(n *apd.Decimal) int64 {
	return int64(n.Exponent) + n.NumDigits() - 1
}
