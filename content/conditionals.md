# 条件句
根据条件控制程序流程：使用 if 实现基础逻辑，if-else 实现二元判断，switch 实现多分支条件。if 支持可选初始化，无需括号但必须使用大括号；switch 支持表达式、类型分支与穿透（fallthrough），是业务逻辑的基础核心。

与 for 类似， if 语句可以在条件之前以一段简短语句开始执行。该语句声明的变量仅在 if 结束之前具有作用域。
```
package main

import (
	"fmt"
	"math"
)

func pow(x, n, lim float64) float64 {
	if v := math.Pow(x, n); v < lim {
		return v
	}
	return lim
}

func main() {
	fmt.Println(
		pow(3, 2, 10),
		pow(3, 3, 20),
	)
}

```

## if
这是一种基础条件语句，用于根据布尔条件执行代码，支持在条件检查前添加可选的初始化语句。条件两侧无需括号，但必须使用大括号包裹代码块。可通过 else if 链式调用实现多条件判断，是控制流的基础组成部分。

在 if 短语句中声明的变量也可在任何 else 块内使用。（在 main 中，对 pow 的两次调用都会在 fmt.Println 的调用开始之前返回其结果。）
```
package main

import (
	"fmt"
	"math"
)

func pow(x, n, lim float64) float64 {
	if v := math.Pow(x, n); v < lim {
		return v
	} else {
		fmt.Printf("%g >= %g\n", v, lim)
	}
	// can't use v here, though
	return lim
}

func main() {
	fmt.Println(
		pow(3, 2, 10),
		pow(3, 3, 20),
	)
}
```

## if-else
用于二元决策的基础条件语句。if 用于判断条件，else 用于处理分支路径。可包含可选的初始化语句。条件两侧无需括号，但必须使用大括号。是程序控制流的基础。

在 if 短语句中声明的变量也可在任何 else 块内使用。

## switch
一种简洁的方式，用于将变量与多个值进行比较并执行对应的代码块。无需 break 语句（默认不存在贯穿逻辑）。适用于所有可比较类型，每个 case 支持多个值，同时支持表达式与类型切换。相比 if-else 链式结构可读性更强。

Go 的 switch 语句挺不错的。首先，你不需要在每个案件结束时就中断。
```
switch c {
case '&':
    esc = "&amp;"
case '\'':
    esc = "&apos;"
case '<':
    esc = "&lt;"
case '>':
    esc = "&gt;"
case '"':
    esc = "&quot;"
default:
    panic("unrecognized escape character")
}
```

### 不仅仅是整数
switch可以对任何类型的值工作。
```
switch syscall.OS {
case "windows":
    sd = &sysDir{
        Getenv("SystemRoot") + `\system32\drivers\etc`,
        []string{
            "hosts",
            "networks",
            "protocol",
            "services",
        },
    }
case "plan9":
    sd = &sysDir{
        "/lib/ndb",
        []string{
            "common",
            "local",
        },
    }
default:
    sd = &sysDir{
        "/etc",
        []string{
            "group",
            "hosts",
            "passwd",
        },
    }
}
```

### 缺少表达式
事实上，你根本不需要switch任何设备。没有值的switch表示“开关为真”，使其成为 if-else 链更干净的版本，如 Effective Go 中的示例：
```
func unhex(c byte) byte {
    switch {
    case '0' <= c && c <= '9':
        return c - '0'
    case 'a' <= c && c <= 'f':
        return c - 'a' + 10
    case 'A' <= c && c <= 'F':
        return c - 'A' + 10
    }
    return 0
}
```

### Break
Go 的 switch 语句 break 隐含了，但 break 依然有用，一般来说一个case执行完：
```
command := ReadCommand()
argv := strings.Fields(command)
switch argv[0] {
case "echo":
    fmt.Print(argv[1:]...)
case "cat":
    if len(argv) <= 1 {
        fmt.Println("Usage: cat <filename>")
        break
    }
    PrintFile(argv[1])
default:
    fmt.Println("Unknown command; try 'echo' or 'cat'")
}
```

### Fall through
要跳转至后续案例，请使用 fallthrough 关键字：
```
v := 42
switch v {
case 100:
    fmt.Println(100)
    fallthrough
case 42:
    fmt.Println(42)
    fallthrough
case 1:
    fmt.Println(1)
    fallthrough
default:
    fmt.Println("default")
}
// Output:
// 42
// 1
// default
```

另一个例子：
```
// Unpack 4 bytes into uint32 to repack into base 85 5-byte.
var v uint32
switch len(src) {
default:
    v |= uint32(src[3])
    fallthrough
case 3:
    v |= uint32(src[2]) << 8
    fallthrough
case 2:
    v |= uint32(src[1]) << 16
    fallthrough
case 1:
    v |= uint32(src[0]) << 24
}
```
“穿透”环节必须成为此案例中的最后一步；你不能写出类似这样的内容
```
switch {
case f():
    if g() {
        fallthrough // Does not work!
    }
    h()
default:
    error()
}
```
不过，你可以通过使用“标记”的 fallthrough 来应对这个问题：
```
switch {
case f():
    if g() {
        goto nextCase // Works now!
    }
    h()
    break
nextCase:
    fallthrough
default:
    error()
}
```
fallthrough 在类型切换中不起作用。

从上面可以得出结论：Go 的普通 switch 默认只执行匹配的 case；要继续执行下一个 case，需要显式写 fallthrough。

### Multiple cases
如果您想在同一情况下使用多个值，请使用逗号分隔的列表。
```
func letterOp(code int) bool {
    switch chars[code].category {
    case "Lu", "Ll", "Lt", "Lm", "Lo":
        return true
    }
    return false
}
```

### Type switch
通过类型切换，你可以仅切换接口值的类型：
```
func typeName(v interface{}) string {
    switch v.(type) {
    case int:
        return "int"
    case string:
        return "string"
    default:
        return "unknown"
    }
}
```

你也可以声明一个变量，它将会具有每个 case 的类型：
```
func do(v interface{}) string {
    switch u := v.(type) {
    case int:
        return strconv.Itoa(u*2) // u has type int
    case string:
        mid := len(u) / 2 // split - u has type string
        return u[mid:] + u[:mid] // join
    }
    return "unknown"
}

do(21) == "42"
do("bitrab") == "rabbit"
do(3.142) == "unknown"
```

### Noop 案例
有时，拥有不需要执行任何操作的情况是有用的。这可能会让人感到困惑，因为看起来“noop 情况（noop 是 “no operation” 的缩写，意思是“不执行任何操作”。​）”和后续情况似乎都有相同的动作，但实际上并非如此。

```
func pluralEnding(n int) string {
    ending := ""

    switch n {
    case 1:
    default:
        ending = "s"
    }

    return ending
}

fmt.Sprintf("foo%s\n", pluralEnding(1))  == "foo"
fmt.Sprintf("bar%s\n", pluralEnding(2))  == "bars"
```
