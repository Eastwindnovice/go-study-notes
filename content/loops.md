# 循环
Go 仅有一种循环结构：灵活的 for 循环。基础形式包含初始化、条件判断和后置语句。支持针对数组、切片、映射、字符串、通道的 for range 语法。可创建无限循环或类 while 循环，通过 break 和 continue 进行控制。

Go 只有一种循环构造，即 for 循环。基本的 for 循环由三个以分号分隔的组成部分构成：
* init 语句：在第一次迭代之前执行
* 条件表达式：在每次迭代之前进行评估
* 后置语句：在每次迭代结束时执行

init 语句通常会是变量声明，而在此声明的变量仅在 for 语句的作用域内可见。当布尔条件的值为 false 时，该循环将停止迭代。与 C、Java 或 JavaScript 等其他语言不同， for 语句的三个组成部分周围没有括号，且 { } 大括号始终是必需的。
```
package main

import "fmt"

func main() {
	sum := 0
	for i := 0; i < 10; i++ {
		sum += i
	}
	fmt.Println(sum)
}
```

## for loop
Go 语言唯一的循环结构，可灵活满足所有迭代需求。经典形式包含初始化、条件判断、后置语句三部分；省略不同组件可实现不同行为（无限循环、类 while 循环）。可配合 break、continue、标签使用以支持嵌套循环，还可通过 for range 便捷遍历集合。

## for-range
这是一种特殊形式的 for 循环，用于遍历数组、切片、映射、字符串和通道，会返回索引/键和对应的值。针对字符串时，它返回符文的索引与符文值；针对通道时，仅返回值。可使用空白标识符 _ 来忽略不需要的返回值。

range句法提供了一种对数组、切片、字符串、映射或通道进行迭代的方式。
```
for k, v := range myMap {
    log.Printf("key=%v, value=%v", k, v)
}

for v := range myChannel {
    log.Printf("value=%v", v)
}

for i, v := range myArray {
    log.Printf("array value at [%d]=%v", i, v)
}
```

如果范围表达式左侧仅使用一个值，那么该值就是本表中的第 1 个值。这里的关键是：range 每次循环能返回什么，取决于它遍历的对象。 如果左边只写一个变量，拿到的是表里的“第一个值”，不一定是元素本身。

遍历数组或切片：索引、元素。
```
names := []string{"小明", "小红", "小刚"}

for i, name := range names {
    fmt.Println(i, name)
}
```
输出：
```
0 小明
1 小红
2 小刚
```
这里 i 是索引，name 是元素值。如果只写一个变量，拿到的是索引：
```
for i := range names {
    fmt.Println(i)
}
```
输出：
```
0
1
2
```
如果只想要元素，不想要索引，可以用 _ 忽略索引：
```
for _, name := range names {
    fmt.Println(name)
}
```

遍历字符串：字节位置、字符。
```
s := "Go中"

for i, ch := range s {
    fmt.Printf("位置：%d，字符：%c\n", i, ch)
}
```
输出：
```
位置：0，字符：G
位置：1，字符：o
位置：2，字符：中
```
其中 i 是字符在字符串中的起始字节位置，ch 是字符对应的 Unicode 码点，类型是 rune（即 int32）。%c 会把它按字符打印出来。注意，字节位置不一定每次加 1。例如：
```
for i, ch := range "中A" {
    fmt.Printf("%d %c\n", i, ch)
}
```
输出：
```
0 中
3 A
```
因为 UTF-8 编码下的“中”占 3 个字节，所以 A 从字节位置 3 开始。

遍历 map：键、值。
```
scores := map[string]int{
    "小明": 90,
    "小红": 85,
}

for name, score := range scores {
    fmt.Println(name, score)
}
```
可能输出：
```
小明 90
小红 85
```
第一个变量 name 是 key（键）​，第二个变量 score 是 value（值）​。map 的遍历顺序不保证固定，因此输出也可能先显示小红。
如果只写一个变量：
```
for name := range scores {
    fmt.Println(name)
}
```
拿到的就是键，而不是分数。

遍历 channel：直接拿到元素。
```
ch := make(chan string, 2)

ch <- "你好"
ch <- "再见"
close(ch)

for message := range ch {
    fmt.Println(message)
}
```
输出：
```
你好
再见
```
和切片不同，遍历 channel 时，唯一的变量直接是接收到的元素，没有索引，也不能写第二个变量。这里调用 close(ch) 后，range 会在接收完剩余数据时结束；如果 channel 一直没有关闭，循环在没有新数据时会等待。

在遍历值切片或映射时，可以尝试这样做：
```
items := make([]map[int]int, 10)
for _, item := range items {
    item = make(map[int]int, 1) // Oops! item is only a copy of the slice element.
    item[1] = 2                 // This 'item' will be lost on the next iteration.
}
```
make 和赋值看起来可能可行，但 range 的 value 属性（此处存储为 item ）是来自 items 中值的副本，而不是指向 items 中该值的指针。以下操作将会有效：
```
items := make([]map[int]int, 10)
for i := range items {
    items[i] = make(map[int]int, 1)
    items[i][1] = 2
}
```

上述想要表达的意思是：range 取出的元素是一个副本，给副本重新赋值，不会改变切片里的原元素。
`items := make([]map[int]int, 10)` 这行代码创建了一个长度为 10 的切片，切片里的每个元素都是一个 map[int]int。但此时每个 map 都还是 nil，并没有初始化。
```
for _, item := range items {
    item = make(map[int]int, 1)
    item[1] = 2
}
```
以第一次循环为例：
* item 得到 items[0] 的副本，此时它是 nil。
* item = make(...) 创建一个新 map，并让局部变量 item 指向它。
* item[1] = 2 把键值对写进这个新 map。
* 循环结束后，items[0] 仍然是 nil，并没有指向新创建的 map。

所以，循环结束后，items 里的 10 个元素仍然都是 nil。

正确的写法：
```
items := make([]map[int]int, 10)

for i := range items {
    items[i] = make(map[int]int, 1)
    items[i][1] = 2
}

fmt.Println(items[0]) // map[1:2]
```
这里的区别在于：items[i] = ... 直接修改了切片里的元素，把新 map 保存到了切片中。接下来再通过 items[i][1] = 2 往这个 map 里写入数据。
一个容易混淆的地方。虽然 item 是副本，但如果切片里的 map 已经初始化，通过 item 修改 map 的内容仍然会生效：
```
items := []map[int]int{
    make(map[int]int),
}

for _, item := range items {
    item[1] = 2
}

fmt.Println(items[0]) // map[1:2]
```
这是因为复制 map 值后，item 和 items[0] 仍然指向同一个底层 map。修改这个 map 的内容会被看见；但给 item 重新赋予另一个 map，不会改变 items[0]。

## 遍历映射
使用 for range 遍历映射时，会返回键值对。出于安全考虑，遍历顺序是随机的。可使用空白标识符 _ 忽略键或值。遍历过程中无法修改映射，除非是创建新映射。遍历期间执行删除操作是安全的。

## 字符串迭代
使用 for range 遍历字符串可获取 Unicode 码位（rune）而非字节，该方式会返回索引与 rune 值。直接通过 str[i] 索引得到的是字节。如需随机访问，可使用 []rune(str) 将其转换为 rune 切片。这一点对 Unicode 处理至关重要。

## break
立即退出最内层的循环或 switch 语句。在嵌套循环中，仅退出当前所在的直接循环；如需终止外层循环，需配合标签使用。它是满足条件时提前终止流程的关键，可帮助编写不会产生不必要后续执行的高效循环。

## continue
跳过当前迭代的剩余部分，直接进入下一次循环迭代。除非配合标签使用，否则仅作用于最内层循环。适用于元素过滤、提前处理特殊场景、避免嵌套条件判断，可让循环逻辑更简洁高效。

## goto（不鼓励）
Go 语言包含 goto 语句，但不鼓励使用它。该语句仅能跳转到同一函数内的标签。它会造成非结构化的代码流程，导致程序难以阅读、调试和维护。请改用结构化控制流（循环、函数、条件语句）。在现代 Go 编程中，该语句极少需要使用。

标签由带标签语句声明，并用于“break”、“continue”和“goto”语句中。定义一个从未使用的标签是不合法的。与其他标识符不同，标签不具有块作用域，也不会与非标签的标识符产生冲突。标签的作用域是其被声明所在的函数体，并排除任何嵌套函数的体。

“goto”语句会将控制流转移到同一函数内带有相应标签的语句。`GotoStmt = "goto" Label .` `goto Error` 执行“goto”语句不得导致任何在 goto 执行点尚未处于作用域中的变量进入作用域。例如，这个例子：
```
	goto L  // BAD
	v := 3
L:
```
是错误的，因为跳转至标签 L 会跳过 v 的创建。块外部的“goto”语句不能跳转到该块内部的标签。例如，这个例子：
```
if n%2 == 1 {
	goto L1
}
for n > 0 {
	f()
	n--
L1:
	f()
	n--
}
```
是错误的，因为标签 L1 位于“for”语句的块内，而 goto 则不在。

