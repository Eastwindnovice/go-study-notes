# 指针接收者
方法采用 `func (p *Type) methodName()` 语法接收结构体指针，而非结构体副本。当方法需要修改接收者状态，或是结构体体量较大时，就必须采用这种写法。Go 语言在调用方法时会自动处理值与指针的转换。

你可以声明带有指针接收者的方法。这意味着接收器类型具有字面语法 *T 用于某种类型 T 。（此外， T 本身也不能是指针，例如 *int 。）例如，这里的 Scale 方法定义在 *Vertex 上。带有指针接收器的方法可以修改接收器所指向的值（如这里的 Scale 所做的那样）。由于方法通常需要修改其接收器，因此指针接收器比值接收器更为常见。对于值接收者， Scale 方法作用于原始 Vertex 值的副本。（这与任何其他函数参数时的行为相同。） Scale 方法必须具有指针接收者，以修改在 main 函数中声明的 Vertex 值。

```
package main

import (
	"fmt"
	"math"
)

type Vertex struct {
	X, Y float64
}

func (v Vertex) Abs() float64 {
	return math.Sqrt(v.X*v.X + v.Y*v.Y)
}

func (v *Vertex) Scale(f float64) {
	v.X = v.X * f
	v.Y = v.Y * f
}

func main() {
	v := Vertex{3, 4}
	v.Scale(10) // Go 会自动帮你取地址，相当于：(&v).Scale(10)
	fmt.Println(v.Abs())
}
```

> 这里我们来回顾一下之前的函数的声明形式和方法的声明形式：

先看普通函数的声明形式：
```
func 函数名(参数) 返回值类型 {
    // 函数体
}
```
例如：
```
func Add(a, b int) int {
    return a + b
}
```

加上接收器后，就是方法。
```
func (v Vertex) Abs() float64 {
    return math.Sqrt(v.X*v.X + v.Y*v.Y)
}
```

这里的 (v Vertex) 是接收器：

* Vertex 是接收器的类型，表示 Abs 是定义在 Vertex 类型上的方法。
* v 是接收器在方法内部使用的变量名，可以通过 v.X、v.Y 访问字段。
* Abs() 是方法名和参数列表；float64 是返回值类型。

因此，创建一个 Vertex 值后，可以用点语法调用：
```
v := Vertex{3, 4}
result := v.Abs() // result 是 5
```
Abs 方法关联到了 Vertex 类型，而不是被放进了每个结构体变量里。

**这里我们加深一下对这个接收器、指针的理解。** 

可以把接收器理解为“方法的特殊参数”：值接收器拿到结构体的副本，指针接收器拿到指向原结构体的指针。​Go 的接收器遵循同一套规则，并不是一种全新的传递机制。

理解上面那些内容，关键有三点：
* 方法属于哪个类型？
* 调用方法时，接收器拿到了什么？
* 方法内部修改的，是副本，还是原来的变量？

先从普通函数开始：传结构体和传指针有什么区别？​先暂时不看方法，只看你已经接触过的函数。
假设有这个结构体：
```
type Vertex struct {
    X, Y float64
}
```

情况一：函数接收 Vertex
```
func ScaleValue(v Vertex, f float64) {
    v.X = v.X * f
    v.Y = v.Y * f
}
```

调用：
```
v := Vertex{3, 4}

ScaleValue(v, 10)

fmt.Println(v) // {3 4}
```
这里调用函数时，main 中的 v 被复制了一份，交给 ScaleValue 的参数 v。
```
main 中的 v          函数中的 v
{3, 4}    ──复制──>   {3, 4}
                      改成 {30, 40}

main 中的 v 仍然是 {3, 4}
```
虽然这两个变量都叫 v，但它们是不同函数里的两个变量。函数里面修改的是自己的那一份。

情况二：函数接收 *Vertex
```
func ScalePointer(v *Vertex, f float64) {
    v.X = v.X * f
    v.Y = v.Y * f
}
```
调用：
```
v := Vertex{3, 4}

ScalePointer(&v, 10)

fmt.Println(v) // {30 40}
```

这里的 &v 表示：取出变量 v 的地址。传给函数的是指向这个 v 的指针。
```
main 中的 v：{3, 4}
       ↑
       │ 指向
函数中的 v：指针
```

所以函数通过指针修改字段时，修改的是 main 中那个结构体。注意，这里仍然是值传递：函数得到的是一份指针值的副本。只不过，复制前后的指针都指向同一个结构体。这和你之前理解 slice 时的“复制了地址卡片，但没有复制仓库”很相似。只是这里的卡片是指针，指向的是一个 Vertex 变量。

& 和 * 到底是什么意思？看这几行：
```
x := 10
p := &x

fmt.Println(x)  // 10
fmt.Println(*p) // 10

*p = 20
fmt.Println(x)  // 20
```

可以这样理解：

| 写法 | 含义 |
| --- | --- |
| x | 变量 x 本身，值是 10 |
| &x | 取得 x 的地址 |
| p := &x | 让 p 保存指向 x 的指针 |
| *p | 通过指针 p 访问它指向的变量 |
| *p = 20 | 把 p 指向的变量修改为 20 |

此时 p 的类型是 *int，表示“指向 int 的指针”。\* 在不同位置有不同作用：
```
var p *int // 类型中的 *：表示“指向 int 的指针”

fmt.Println(*p) // 表达式中的 *：访问指针指向的值
```

对于当前页面：

```
func (v *Vertex) Scale(f float64)
```
这里的 *Vertex 出现在类型的位置，意思是：接收器 v 的类型是“指向 Vertex 的指针”。

把普通函数换成方法，你会发现传递规则没变。比如：

```
func (v *Vertex) Scale(f float64) {
    v.X = v.X * f
    v.Y = v.Y * f
}
```

你可以先把它和前面的普通函数并排看：

```
// 普通函数：v 写在参数列表里
func ScalePointer(v *Vertex, f float64) {
    v.X = v.X * f
    v.Y = v.Y * f
}

// 方法：v 写在方法名之前，作为接收器
func (v *Vertex) Scale(f float64) {
    v.X = v.X * f
    v.Y = v.Y * f
}
```

调用方式不同：

```
v := Vertex{3, 4}

ScalePointer(&v, 10) // 普通函数

v.Scale(10)          // 方法
```

这两个例子中的修改效果相同。理解时可以把接收器看作一个写在方法名之前的特殊参数：
它既接收调用时传入的值，也让方法关联到相应的类型。

另一个方法：
```
func (v Vertex) Abs() float64 {
    return math.Sqrt(v.X*v.X + v.Y*v.Y)
}
```

也可以和普通函数类比：
```
func Abs(v Vertex) float64 {
    return math.Sqrt(v.X*v.X + v.Y*v.Y)
}
```
v.Abs() 与 Abs(v) 在这个例子中都可以理解为：把 Vertex 的值复制一份，交给计算逻辑。
方法和普通函数的声明、调用形式有区别，但接收器的传递依然遵循值传递规则。


那么回到最上面的一个代码片段，v.Scale(10)，为什么没有写 &v？
```
v := Vertex{3, 4}
v.Scale(10)
```
v 是 Vertex，但 Scale 的接收器是 *Vertex。为什么能直接调用？
因为这里的 v 是一个可以取地址的变量，Go 会帮你自动取地址。你可以把这次调用理解为：
```
(&v).Scale(10)
```
所以：`v.Scale(10)`。并不代表 Scale 收到的是结构体副本。要看的是方法声明中的接收器类型：
```
func (v *Vertex) Scale(f float64)
```
这里是 *Vertex，因此它收到的是指针。不过，自动取地址不是对所有表达式都成立；
这里能这么做，是因为 main 中的 v 是可以取地址的变量。再看方法内部：`v.X = v.X * f
` 既然 v 是指针，为什么不是 (*v).X？ Go 也提供了简写。这里的：v.X 相当于：
(*v).X
也就是通过指针找到结构体，再访问它的 X 字段。于是整句可以展开理解为：`(*v).X = (*v).X * f` 实际写 Go 时，通常直接写 v.X 就可以。


