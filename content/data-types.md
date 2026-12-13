# 数据类型
丰富的内置类型集合：整数（int8-64）、无符号整数（uint8-64）、浮点数（float32/64）、复数、布尔值、字符串、runes。静态类型——在编译时确定的类型，用于早期错误检测和性能优化。这对高效、可靠的程序至关重要。

Go 的基本类型有：
```
bool

string

int  int8  int16  int32  int64
uint uint8 uint16 uint32 uint64 uintptr

byte // alias for uint8

rune // alias for int32
     // represents a Unicode code point

float32 float64

complex64 complex128
```

然后来看一下示例代码片段种数据类型的使用：

```
package main

import (
	"fmt"
	"math/cmplx"
)

var (
	ToBe   bool       = false
	MaxInt uint64     = 1<<64 - 1
	z      complex128 = cmplx.Sqrt(-5 + 12i)
)

func main() {
	fmt.Printf("Type: %T Value: %v\n", ToBe, ToBe)
	fmt.Printf("Type: %T Value: %v\n", MaxInt, MaxInt)
	fmt.Printf("Type: %T Value: %v\n", z, z)
}

// Type: bool Value: false
// Type: uint64 Value: 18446744073709551615
// Type: complex128 Value: (2+3i)
```

该示例展示了多种类型的变量，同时也表明变量声明可以像导入语句一样被“分解”到块中。int 、 uint 和 uintptr 类型在 32 位系统上通常为 32 位宽，在 64 位系统上则为 64 位宽。当你需要整数值时，应使用 int ，除非你有特定理由使用有符号或无符号整数类型。

## 数字类型
### Integers (Signed, Unsigned)
有符号整数（int8、int16、int32、int64）可处理正负数。无符号整数（uint8、uint16、uint32、uint64）仅能处理非负数，但可表示的正数范围更大。int/uint 的具体长度取决于对应平台，需根据数值范围和内存需求进行选择。

### Floating Points
共两种类型：float32（单精度）与 float64（双精度，默认值）。采用 IEEE 754 标准表示实数。可能产生精度误差，**不适用于精确的金融计算。** 是科学计算与图形处理的必备类型。

### Complex Numbers
内置对 complex64 和 complex128 类型的支持。可通过 complex() 函数或 3+4i 这类字面量创建。提供 real()、imag()、abs() 函数，适用于数学计算、信号处理及科学类应用场景。

## 其他类型
### Boolean
bool 类型表示 true 或 false 值，默认零值为 false。它是条件逻辑、控制流和二元状态的基础，由比较运算（==、!=）和逻辑运算（&&、||、!）生成结果。

### Runes
以 int32 类型表示 Unicode 码点。启用对国际字符和表情符号的恰当处理。使用单引号，如 'A' 或 '中'。对于国际化应用以及正确处理超出 ASCII 的全球文本内容至关重要。

### Go 语言中的Strings, bytes, runes and characters
这一部分我们来探讨字节、字符和 rune 之间的区别，Unicode 与 UTF-8 的区别，字符串与字符串字面量之间的区别，以及其他更为细微的差别。因为这内在的东西其实非常有用。探讨这个话题的一种方式是将其视为对这样一个常见问题的回答：“当我按位置 n 索引一个 Go 字符串时，为什么得不到第 n 个字符？”正如你们将会看到的，这个问题引导我们深入了解了现代世界中文本是如何运作的诸多细节。

> 对于其中的一些问题，从这篇文章链接里面也可以了解一些：https://www.joelonsoftware.com/2003/10/08/the-absolute-minimum-every-software-developer-absolutely-positively-must-know-about-unicode-and-character-sets-no-excuses/

为了更好的理解这个探讨话题，先来补充一点前置知识。
#### 什么是字符串？
**在 Go 语言中，字符串实际上是一个只读字节切片。** 

> 什么是字节切片？字节切片是 Go 中类型为 []byte 的切片，用来存放一段可以修改的字节序列。其中 byte 是 uint8 的别名，每个字节的值范围是 0 到 255。它既可以存放文本的编码结果，也可以存放图片、网络数据等任意二进制内容。

> 字节切片的工作机理是可以这么看，把切片理解为一张指向底层数组的“视图”。切片本身不直接包含全部数据，而是记录了三个关键信息：起始位置、长度、容量

比如下面这个代码片段：
```
data := []byte{10, 20, 30, 40}
part := data[1:3]

fmt.Println(part)      // [20 30]
fmt.Println(len(part)) // 2
fmt.Println(cap(part)) // 3
```
这里 part 包含下标 1 和 2 对应的元素，但不包含下标 3 的元素。它的容量是 3，因为从 data 的下标 1 开始到底层数组末尾，还有三个元素的位置。

**共享底层数据。** 对已有切片做切片操作，通常不会复制数据；新旧切片会共享底层数组。因此，通过一个切片修改元素，另一个切片可能也会看到变化：
```
data := []byte{10, 20, 30, 40}
part := data[1:3]

part[0] = 99

fmt.Println(part) // [99 30]
fmt.Println(data) // [10 99 30 40]
```
给变量赋值或向函数传递切片时，复制的是切片的描述信息，不是整份底层数据。因此，函数可以修改调用方看到的元素；但在函数内改变切片的长度，不会自动改变调用方的切片长度。
需要独立的数据副本时，可以使用 copy：
```
original := []byte{1, 2, 3}
independent := make([]byte, len(original))
copy(independent, original)

independent[0] = 99
// original 仍然是 [1 2 3]
```

**追加数据时的情况。** 使用 append 可以在字节切片末尾追加数据：
```
data := []byte{1, 2}
data = append(data, 3, 4)
```
如果现有容量足够，append 会利用原来的底层数组；如果容量不足，它会分配更大的底层数组并复制原有数据。因此要接收 append 的返回值：返回的切片长度已经更新，也可能指向新的数组。

**这也意味着：追加之后，新旧切片有时仍共享底层数组，有时不再共享，取决于是否发生了重新分配。** 

**与字符串的转换。** 可以在字符串和字节切片之间转换：
```
s := "你好"
b := []byte(s)

fmt.Println(len(b)) // 6：UTF-8 编码后共 6 个字节
b[0] = 'A'          // 可以修改字节切片

s2 := string(b)     // 转回字符串
```
转换后的字节切片可以独立修改，不会改变原字符串。但要注意：一个汉字在 UTF-8 中通常占多个字节，修改单个字节可能破坏 UTF-8 编码。需要按 Unicode 码点处理文本时，通常使用 for range 或 []rune，而不是逐字节修改。

上述关于字节切片是什么以及工作机理都已经讲好了，那么回到正题。字符串可以包含任意字节。它并不要求包含 Unicode 文本、UTF-8 文本或任何其他预定义格式。就字符串的内容而言，它完全等同于一段字节切片。

这是一个字符串字面量（稍后还会详细介绍），它使用 \xNN 表示法来定义一个字符串常量，该常量包含一些特殊的字节值。（当然，字节的范围是从十六进制值 00 到 FF，包括 00 和 FF。）
比如说：
```
const sample = "\xbd\xb2\x3d\xbc\x20\xe2\x8c\x98"
```

因为我们的样本字符串中的一些字节并非有效的 ASCII 码，甚至也不是有效的 UTF-8 编码，直接打印该字符串会产生难看的输出。简单的 print 语句。`fmt.Println(sample)`
产生这种混乱局面（其具体形态因环境而异）：`��=� ⌘`

为了弄清楚那串数据究竟包含什么，我们需要将其拆开并检查各个部分。有几种方法可以做到这一点。最明显的方法就是遍历其内容，逐个提取字节，就像这个 for 循环那样：
```
for i := 0; i < len(sample); i++ {
    fmt.Printf("%x", sample[i])
}
```
如前所述，**对字符串进行索引会访问单个字节，而非字符。** 我们将在下文详细回到这个话题。目前，我们就只关注字节吧。这就是逐字节循环的输出：
`bd b2 3d bc 20 e2 8c 98`

请注意各个字节是否与定义该字符串的十六进制转义字符相匹配。为杂乱的字符串生成可展示输出的更简便方法，是使用 %x （十六进制）格式的 verb 项 fmt.Printf 。它只是将字符串的连续字节以十六进制数字形式输出出来，每个字节输出两个这样的数字。
`fmt.Printf("%x\n", sample)`。将其输出与上述进行比较：bdb23dbc20e28c98`。一个不错的技巧就是使用该格式中的“空格”标志，在 % 和 x 之间插入一个空格。将此处使用的格式字符串与上面的进行比较：fmt.Printf("% x\n", sample)。并留意字节是如何以空格分隔出来的，这使得结果稍微没那么令人印象深刻：bd b2 3d bc 20 e2 8c 98。
还有更多内容。 %q （引号内）动词会避开字符串中的任何不可打印字节序列，因此输出是明确的。 fmt.Printf("%q\n", sample)。当大部分字符串可识别为文本，但需要剔除一些特殊特征时，这种技术就很有用；它能生成："\xbd\xb2=\xbc ⌘"。如果我们仔细审视一下，就能看到，在那些杂乱的字符中，埋藏着一个 ASCII 等号符号，以及一个普通空格；而在末尾则出现了众所周知的瑞典“名胜”符号。该符号的 Unicode 值为 U+2318，由空格之后的字节以 UTF-8 编码，其十六进制值为 20 ： e2 8c 98 。
如果我们对字符串中的奇怪值感到陌生或困惑，可以使用“plus”标志对 %q 动词。该标志会使输出不仅转义不可打印序列，还会转义任何非 ASCII 字节，同时均按 UTF-8 进行解析。其结果是，它会暴露出字符串中代表非 ASCII 数据的正确格式化的 UTF-8 的 Unicode 值：fmt.Printf("%+q\n", sample)。采用该格式时，瑞典符号的 Unicode 值显示为 \u 转义："\xbd\xb2=\xbc \u2318"。在调试字符串内容时，了解这些打印技术是有益的，并且在接下来的讨论中也会很有用。同样值得注意的是，所有这些方法对于字节切片和字符串的表现完全一致。

以下是我们列出的全部打印选项，以完整的程序形式呈现：
```
package main

import "fmt"

func main() {
    const sample = "\xbd\xb2\x3d\xbc\x20\xe2\x8c\x98"

    fmt.Println("Println:")
    fmt.Println(sample)

    fmt.Println("Byte loop:")
    for i := 0; i < len(sample); i++ {
        fmt.Printf("%x ", sample[i])
    }
    fmt.Printf("\n")

    fmt.Println("Printf with %x:")
    fmt.Printf("%x\n", sample)

    fmt.Println("Printf with % x:")
    fmt.Printf("% x\n", sample)

    fmt.Println("Printf with %q:")
    fmt.Printf("%q\n", sample)

    fmt.Println("Printf with %+q:")
    fmt.Printf("%+q\n", sample)
}
```
输出结果如下所示：
```
Println:
��=� ⌘
Byte loop:
bd b2 3d bc 20 e2 8c 98 
Printf with %x:
bdb23dbc20e28c98
Printf with % x:
bd b2 3d bc 20 e2 8c 98
Printf with %q:
"\xbd\xb2=\xbc ⌘"
Printf with %+q:
"\xbd\xb2=\xbc \u2318"

Program exited.
```

那么现在有一个问题：**字符串和字节是什么关系** 。 在 Go 中，字符串本身保存的就是字节序列，不需要先转换成十六进制才能索引。区别在于，字符串中的字节有时代表文本，有时也可能只是任意数据。比如说：
```
s := "中"

fmt.Println(len(s))      // 3：字符串有 3 个字节
fmt.Printf("% x\n", s)   // e4 b8 ad
fmt.Printf("%d\n", s[0]) // 228
```
这里，"中" 在源代码中按 UTF-8 编码表示为三个字节。e4 b8 ad 是这三个字节的十六进制写法；第一个字节 e4 用十进制显示就是 228。
因此可以这样区分：**UTF-8 决定文本如何编码为字节；十六进制只是显示这些字节的一种方式。​** 

#### UTF-8 和字符串字面量
正如我们所看到的，对字符串进行索引会返回其字节，而不是字符：字符串仅仅是一组字节。这意味着，当我们把字符值存储到字符串中时，我们存储的其实是它的逐字节表示形式。让我们来看一个更可控的例子，以了解这一过程是如何发生的。

这里有一个简单的程序，以三种不同的方式打印一个字符串常量：一次作为普通字符串，一次作为仅支持 ASCII 的引号字符串，一次以十六进制表示的单个字节。为避免任何混淆，我们创建一个由反引号括起的“原始字符串”，这样它只能包含纯文本。（正如上文所示，由双引号括起的普通字符串可以包含转义序列。）
```
func main() {
    const placeOfInterest = `⌘`

    fmt.Printf("plain string: ")
    fmt.Printf("%s", placeOfInterest)
    fmt.Printf("\n")

    fmt.Printf("quoted string: ")
    fmt.Printf("%+q", placeOfInterest)
    fmt.Printf("\n")

    fmt.Printf("hex bytes: ")
    for i := 0; i < len(placeOfInterest); i++ {
        fmt.Printf("%x ", placeOfInterest[i])
    }
    fmt.Printf("\n")
}
```
结果：
```
plain string: ⌘
quoted string: "\u2318"
hex bytes: e2 8c 98 

Program exited.
```
这提醒我们，Unicode 字符值 U+2318、“地点兴趣”符号⌘由字节 e2 8c 98 表示，而这些字节就是十六进制值 2318 的 UTF-8 编码。这可能显而易见，也可能不太明显，具体取决于你对 UTF-8 的熟悉程度，但值得花一点时间来解释字符串的 UTF-8 表示是如何生成的。简单的事实就是：**它在源代码编写时就已经生成了。** 

Go 中的源代码被定义为 UTF-8 文本；不允许其他任何表示形式。这意味着，在源代码中，当我们写入该文本时：`⌘`。用于创建该程序的文本编辑器会将符号⌘的 UTF-8 编码放入源文本中。当我们打印出十六进制字节时，其实只是在把编辑器放入文件中的数据转出来。简而言之，Go 源代码是 UTF-8 的，因此字符串字面量的源代码就是 UTF-8 文本。如果该字符串字面量不包含任何转义序列——而普通字符串无法做到这一点——那么构造出的字符串将恰好包含引号之间的源文本。因此，从定义和构造来看，普通字符串始终会包含其内容的有效 UTF-8 表示形式。同样，除非它包含像前一节中那样的破坏 UTF-8 编码的转义字符，否则普通字符串字面量也始终会包含有效的 UTF-8 编码。

有些人认为 Go 字符串始终都是 UTF-8，但实际上并非如此：只有字符串字面量才是 UTF-8。正如前一节所展示的，字符串值可以包含任意字节；而本节所展示的内容也表明，只要没有字节级转义，字符串字面量始终包含 UTF-8 文本。

总结来说，字符串可以包含任意字节，但当它们由字符串字面量构建时，这些字节几乎总是 UTF-8。

#### 码点、字符和runes
到目前为止，我们在使用“byte”和“character”这两个词时一直非常谨慎。部分原因是字符串包含字节，另一部分是因为“字符”这一概念有点难以界定。Unicode 标准使用“代码点”这一术语来指代由单个值所表示的项。代码点 U+2318，其十六进制值为 2318，代表符号⌘。

为了选取一个更通俗的例子，Unicode 代码点 U+0061 就是小写拉丁字母“A”：a.

但是小写带重音符号的字母“A”，à呢？它是一个字符，也是一个代码点（U+00E0），但它还有其他表示形式。例如，我们可以使用“组合式”重音代码点 U+0300，并将其附加到小写字母 a，U+0061，来构成同一个字符à。一般来说，一个字符可以由多种不同的代码点序列来表示，因此也可以由不同序列的 UTF-8 字节来表示。

因此，计算领域的字符概念是模糊的，或者至少令人困惑，所以我们对此谨慎使用。为了让事物具有可靠性，存在规范化技术，这些技术能保证给定的字符始终由相同的代码点来表示，不过这个话题目前偏离了主题。后续的博客文章将说明 Go 库是如何处理规范化的。

“代码点”这个说法有点拗口，因此 Go 为这一概念引入了一个更简短的术语：rune。该术语出现在库和源代码中，含义与“代码点”完全相同，但有一个有趣的补充。

Go 语言将单词 rune 定义为类型 int32 的别名，这样当整数值表示代码点时，程序就能保持清晰。此外，在 Go 语言中，你可能认为的字符常量被称为 rune 常量。表达式的类型和值 ： '⌘' 

是带有整数值 0x2318 的 rune 。

总结来说，以下是要点：
* Go 源代码始终为 UTF-8。
* 一个字符串可以容纳任意字节。
* 字符串字面量，不包含字节级转义，始终包含有效的 UTF-8 序列。
* 这些序列代表 Unicode 代码点，称为 rune。
* 在 Go 语言中，并未保证字符串中的字符会被规范化。

#### 范围循环
除了 Go 源代码是 UTF-8 这一公理式细节之外，Go 真正只有一种对待 UTF-8 的特殊方式，那就是在字符串上使用 for range 循环。

我们已经看到了普通 for 循环会怎样的情况。相比之下， for range 循环则会在每次迭代中解码一个 UTF-8 编码的字符。在循环每一次循环中，循环的索引就是当前字符的起始位置，以字节为单位，而代码点就是其数值。这里举一个例子，使用另一个很实用的 Printf 格式 %#U ，它展示了代码点的 Unicode 值及其打印表示形式：
```
const nihongo = "日本語"
for index, runeValue := range nihongo {
    fmt.Printf("%#U starts at byte position %d\n", runeValue, index)
}
```
结果是：
```
U+65E5 '日' starts at byte position 0
U+672C '本' starts at byte position 3
U+8A9E '語' starts at byte position 6

Program exited.
```
输出显示了每个代码点占用多个字节的情况： 
```
U+65E5 '日' starts at byte position 0
U+672C '本' starts at byte position 3
U+8A9E '語' starts at byte position 6
```
那么这里可以思考一下，如果我们加入一个无效的UTF-8字节序列放入字符串中会怎么样呢？先说结论：**遇到无效的 UTF-8 编码时，for range 不会停止：它会返回替换字符 U+FFFD（�），跳过一个无效字节，然后继续遍历。
这里的索引是字节位置，不是第几个字符：日 占 3 个字节，无效的 \xff 占 1 个字节，所以 本 从字节位置 4 开始。** 
代码片段如下：
```
const nihongo = "日\xff本語"
for index, runeValue := range nihongo {
    fmt.Printf("%#U starts at byte position %d\n", runeValue, index)
}
```
结果是：
```
U+65E5 '日' starts at byte position 0
U+FFFD '�' starts at byte position 3
U+672C '本' starts at byte position 4
U+8A9E '語' starts at byte position 7

Program exited.
```

#### Libraries
Go 标准库为解析 UTF-8 文本提供了强有力的支持。如果 for range 循环无法满足你的需求，那么很可能你需要的功能是由该库中的某个包提供的。

其中最重要的此类包是 unicode/utf8 ，它包含用于验证、反汇编和重新组装 UTF-8 字符串的辅助例程。这里是一个与上文 for range 示例等效的程序，但使用的是该包中的 DecodeRuneInString 函数来完成工作。该函数的返回值即为 rune 及其在 UTF-8 编码字节中的宽度。
```
const nihongo = "日本語"
for i, w := 0, 0; i < len(nihongo); i += w {
    runeValue, width := utf8.DecodeRuneInString(nihongo[i:])
    fmt.Printf("%#U starts at byte position %d\n", runeValue, i)
    w = width
}
```
结果是：
```
U+65E5 '日' starts at byte position 0
U+672C '本' starts at byte position 3
U+8A9E '語' starts at byte position 6

Program exited.
```
运行它，以确认它执行的是同样的结果。 for range 循环和 DecodeRuneInString 被定义为产生完全相同的迭代序列。

#### 结论
回答开头提出的问题：字符串是由字节构建而成的，因此对它们进行索引会得到字节，而不是字符。一个字符串甚至可能不包含字符。事实上，“字符”的定义具有模糊性，试图通过定义字符串由字符构成来消解这种模糊性，将是一种错误。

## 字符串
### 原始字符串字面量
包裹在反引号（`）中，会按字面含义解析所有字符，无需转义序列。会完整保留包括换行在内的所有格式。非常适合用于正则表达式、文件路径、SQL 查询、JSON 模板，以及需要大量转义的多行文本场景。

### 解释型字符串字面量
用双引号 (") 包裹，并会处理 \n、\t、\" 等转义序列。支持 Unicode 字符与格式。是最常用的字符串类型，适合需要控制字符但又要求对特殊字符进行转义的文本场景。

对于原始字符串字面量和解释型字符串字面量我在举一段代码片段作为讲解：

```
package main

import "fmt"

func main() {
    raw := `\t`          // 原始字符串
    interpreted := "\t"  // 解释型字符串

    fmt.Printf("原始字符串：%q，长度：%d\n", raw, len(raw))
    fmt.Printf("解释型字符串：%q，长度：%d\n", interpreted, len(interpreted))
}
```
输出：
```
原始字符串："\\t"，长度：2
解释型字符串："\t"，长度：1
```

这里有个容易疑惑的地方：输出用了 %q，它会把字符串以带引号、转义后的形式展示。原始字符串中的 \t 是一个反斜杠和一个字母 t，所以长度为 2。输出时，反斜杠被显示为 \\。
解释型字符串中的 \t 是一个制表符，所以长度为 1。输出时，制表符被显示为 \t。
同样，\n 也是如此：反引号里的 \n 是两个普通字符；双引号里的 \n 是一个换行符。
顺带一提，如果想在双引号字符串里表示字面上的 \t，可以写成 "\\t"：用 \\ 表示一个反斜杠，再接上字母 t。

### 类型转换
可使用 Type(value) 语法在不同类型之间转换值。即使是 int 和 int64 这类相关类型，Go 也要求显式转换。这是处理不同数据类型、确保程序中类型兼容性的必要操作。

表达式 T(v) 会将值 v 转换为类型 T 。

一些数值转换：
```
var i int = 42
var f float64 = float64(i)
var u uint = uint(f)
```
或者，更简单地说：
```
i := 42
f := float64(i)
u := uint(f)
```
与 C 不同，在 Go 中，不同类型元素之间的赋值需要显式转换。
代码片段如下：
```
package main

import (
	"fmt"
	"math"
)

func main() {
	var x, y int = 3, 4
	var f float64 = math.Sqrt(float64(x*x + y*y))
	var z uint = uint(f)
	fmt.Println(x, y, z)
}
```




