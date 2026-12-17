# 映射（maps）
内置关联数据类型将键映射到值。由 make(map[KeyType]ValueType) 或 map 字面量创建的引用类型。键必须是可比较类型。支持插入、删除和查找操作。使用逗号 ok 惯用法检查是否存在：value, ok := map[key]。

在计算机科学中，最实用的数据结构之一是哈希表。存在许多具有不同特性的哈希表实现，但总体而言，它们都能提供快速的查找、添加和删除操作。Go 语言内置了 map 类型，它实现了哈希表的功能。

## 声明与初始化
Go 映射类型是这样的：```map[KeyType]ValueType```

其中 KeyType 可以是任何可比较的类型（稍后会详细说明），而 ValueType 则可以是任何类型，包括另一个映射！
> 可比较类型：布尔、数值、字符串、指针、通道、接口，以及元素全部可比较的数组和结构体。​
> 不可比较类型： 以下类型不能使用 == 或 != 相互比较，也不能作为 map 的键：
```
[]int             // 切片
map[string]int    // 映射
func()            // 函数
```
例如：
```
// 错误：切片不可比较
// if []int{1, 2} == []int{1, 2} {}

// 错误：切片不能作为 map 的键
// m := map[[]int]string{}
```

该变量 m 是字符串键到整数值的映射：`var m map[string]int`

映射类型属于引用类型，类似于指针或切片，因此上述 m 的值就是 nil ；它并不指向已初始化的映射。读取时，nil 映射表现得像空映射，但尝试向 nil 映射写入数据会导致运行时panic；切勿这样做。要初始化映射，请使用内置的 make 函数：`m = make(map[string]int)`。

make 函数分配并初始化哈希映射数据结构，并返回一个指向该结构的映射值。该数据结构的细节属于运行时的实现细节，不由语言本身规定。在本文中，我们将重点关注映射的使用，而非其实现。

## 处理映射
Go 为处理映射提供了熟悉的语法。该语句将键 "route" 设置为值 66 ：`m["route"] = 66`

该语句检索键 "route" 下存储的值，并将其赋值给新变量 i：`i := m["route"]`

如果请求的键不存在，我们会得到值类型的零值。在这种情况下，值类型为 int ，因此零值为 0 ：`j := m["root"] // j == 0` 

内置的 len 函数返回映射中项目的数量：`n := len(m)`

内置的 delete 函数会从映射中移除一项条目：`delete(m, "route")`

delete 函数不会返回任何内容，如果指定的键不存在，则也不会执行任何操作

用于判断密钥存在的两值赋值测试：`i, ok := m["route"]`
在此声明中，第一个值（ i ）被赋予键 "route" 下存储的值。如果该键不存在， i 就是值类型的零值（ 0 ）。第二个值（ ok ）是一个 bool ，如果该键存在于映射中则为 true ，否则为 false 。


若要测试一个键而不检索其值，请将第一个值替换为下划线：`_, ok := m["route"]`

要对映射的内容进行迭代，请使用 range 关键字：
```
for key, value := range m {
    fmt.Println("Key:", key, "Value:", value)
}
```

要使用一些数据初始化map，请使用map字面量：
```
commits := map[string]int{
    "rsc": 3711,
    "r":   2138,
    "gri": 1908,
    "adg": 912,
}
```
同样的语法可用于初始化空映射，它在功能上与使用 make 函数完全相同：`m = map[string]int{}`

## 利用零值
这里为了方便理解下面的内容，我们来稍微额外补充一点后面要学到的知识点：
结构体：struct；指针：*Node；接口：interface{}，也就是现在经常写的any。

### struct 结构体

结构体可以理解为：把多个相关的数据组合成一个新的类型。​例如，一个人通常有姓名和年龄：
```
type Person struct {
  Name string
  Age  int
}
```
这里定义了一个叫 Person 的结构体类型，它包含两个字段：
```
Person
├── Name：string
└── Age：int
```
创建一个 Person：
```
p := Person{
    Name: "Tom",
    Age:  18,
}
```
访问字段：
```
fmt.Println(p.Name) // Tom
fmt.Println(p.Age)  // 18
```
也可以先创建空结构体，再给字段赋值：
```
var p Person

p.Name = "Tom"
p.Age = 18
```
访问字段：
```
fmt.Println(p.Name) // Tom
fmt.Println(p.Age)  // 18
```
也可以先创建空结构体，再给字段赋值：
```
var p Person

p.Name = "Tom"
p.Age = 18
```
结构体中的字段可以是各种类型：
```
type User struct {
    ID      int
    Name    string
    Enabled bool
}
```
也可以包含另一个结构体：
```
type Address struct {
    City string
}

type User struct {
    Name    string
    Address Address
}
```
使用：
```
u := User{
    Name: "Tom",
    Address: Address{
        City: "Beijing",
    },
}

fmt.Println(u.Address.City)
```

### node 节点
比如：
```
type Node struct {
    Next  *Node
    Value interface{}
}
```
可以拆成：
```
Node
├── Next：*Node
└── Value：interface{}
```
它表示一个节点。节点有两个部分：Value和Next。为什么 Next 的类型是 *Node，而不是 Node？因为一个节点需要记录“下一个节点”，而下一个节点本身也是 Node。如果直接写成：
```
type Node struct {
    Next  Node
    Value int
}
```
那么 Node 里面包含一个 Node，这个内部 Node 又包含一个 Node，会无限嵌套：
```
Node
└── Node
    └── Node
        └── Node
            └── ...
```
因此，Next 不直接保存完整的下一个节点，而是保存下一个节点的地址，也就是：```Next *Node```。

#### 指针
指针可以理解为：保存某个变量地址的值。先看普通变量：```x := 10```。此时：x 中保存的是 10。使用 &x 可以获得变量 x 的地址：```p := &x```。
* x 的类型是 int
* p 的类型是 *int
* p 保存的是 x 的地址

```
x：10
▲
│
p：指向 x 的地址
```

通过 *p 可以访问指针指向的值：```fmt.Println(*p) // 10```
也可以通过指针修改原变量：
```
*p = 20

fmt.Println(x)  // 20
fmt.Println(*p) // 20
```
这里的 * 有两种常见含义：
```
var p *int // 声明一个指向 int 的指针

value := *p // 取出指针指向的值
```
在类型声明中：```*int```。表示“指向 int 的指针”。 在表达式中：``` *p ```。表示“取出 p 指向的值”。

#### 结构体指针的用法
假设有一个结构体：
```
type Person struct {
    Name string
    Age  int
}
```
可以创建一个结构体变量：
```
p := Person{
    Name: "Tom",
    Age:  18,
}
```
然后获取它的地址：
```
ptr := &p
```
此时：
```
p：一个 Person
ptr：指向 p 的 *Person。
```

通过指针访问字段：`fmt.Println(ptr.Name)`。Go 允许你省略中间的 *，所以：```ptr.Name```。等价于：``` (*ptr).Name ```。
通过指针修改字段：
```
ptr.Age = 20

fmt.Println(p.Age) // 20
```
也可以直接使用 new 创建一个结构体指针：
```
p := new(Person)

p.Name = "Tom"
p.Age = 18
```
new(Person) 的结果类型是：``` *Person ``` 。
不过初学阶段更常见、更容易理解的是：
```
p := &Person{
    Name: "Tom",
    Age:  18,
}
```

#### 什么是 nil？
nil 可以理解为：没有指向任何对象，或者没有实际内容。​指针的零值是 nil：
```
var p *int

fmt.Println(p == nil) // true
```
此时 p 没有指向任何有效变量，不能直接取值：`fmt.Println(*p) // panic`
使用指针前，通常要先判断：
```
if p != nil {
    fmt.Println(*p)
}
```

结构体指针也一样：
```
var node *Node

if node != nil {
    fmt.Println(node.Value)
}
```

#### 对上面的知识点做一个小汇总和小结
Person 是类型，*Person 是“指向 Person 的指针类型”，而 &person 是“取变量 person 的地址”。最容易混淆的是：* 和 & 的含义取决于它们出现的位置。

Person：结构体类型。先定义一个结构体：
```
type Person struct {
    Name string
    Age  int
}
```
这里的 Person 是一个类型名，类似于 int、string：
```
var p Person 
```
这表示：p 是一个 Person 类型的变量。它本身就是一个完整的结构体值：`p.Name = "Tom" p.Age = 18`。可以把它想象成：
```
p
┌──────────────┐
│ Name: "Tom"  │
│ Age:  18     │
└──────────────┘
```
也可以使用结构体字面量创建：
```
p := Person{
    Name: "Tom",
    Age:  18,
}
```
*Person：指向 Person 的指针类型。var p *Person。这里的 *Person 整体是一个类型，意思是：p 是一个指针，指向某个 Person。
此时：```p == nil // true```。因为它目前还没有指向任何 Person：`p ──> nil`。注意，*Person 不是一个 Person，而是“指向 Person 的指针”。可以类比：
```
var a int
var b *int
```
其中：int：整数类型；*int：指向整数的指针类型。 同理：Person：结构体类型； *Person：指向结构体的指针类型。

如何让 *Person 指向一个 Person？
```
person := Person{
    Name: "Tom",
    Age:  18,
}

ptr := &person
```
此时：
```
person：一个 Person
ptr：一个 *Person，指向 person
```
关系可以画成：
```
ptr ──────┐
          ▼
      person
   ┌──────────────┐
   │ Name: "Tom"  │
   │ Age:  18     │
   └──────────────┘
```
这里的：`&person` 表示：取变量 person 的地址。 所以：ptr := &person 等价于 ptr 保存 person 的地址。

你经常会看到`ptr := &Person{}` 这不是 &Person，而是：`&(Person{})`。它的意思是：创建一个空的 Person 结构体值；取这个结构体值的地址；得到一个 *Person。也就是说：`ptr := &Person{}`。得到的 ptr 类型是：`*Person`。可以理解成：
```
tmp := Person{}
ptr := &tmp
```
只是 Go 允许你简写成：ptr := &Person{}

Person、*Person、&person 
| 写法 | 含义 | 示例 |
| --- | --- | --- |
| Person | 一个类型名 | var p Person |
| *Person | 指向 Person 的指针类型 | var p *Person |
| person | 一个具体的 Person 变量 | person := Person{} |
| &person | 获取变量 person 的地址，结果是 *Person | p := &person |
| *p | 取出指针 p 指向的 Person 值 | person := *p |
| &Person{} | 创建 Person 并获取其地址，结果是 *Person | p := &Person{} |





当键不存在时，map检索返回零值可能是很方便的。例如，布尔值的映射可以作为一种集合式数据结构（回想一下布尔类型的零值为 false）。这个示例遍历一个 Nodes 的链表并输出它们的取值。它利用 Node 指针的映射来检测链表中的循环。
```
type Node struct {
    Next  *Node
    Value interface{}
}
var first *Node

visited := make(map[*Node]bool)
for n := first; n != nil; n = n.Next {
    if visited[n] {
        fmt.Println("cycle detected")
        break
    }
    visited[n] = true
    fmt.Println(n.Value)
}
```

当 n 已被访问时，表达式为 true ；如果 n 不存在，则为 false 。无需使用双值形式来检测 n 是否存在于映射中；零值默认值会为我们完成这一检测。

另一个有用的零值实例是切片映射。向空切片追加内容只会分配一个新的切片，因此向切片映射追加一个值只需一行代码；无需检查键是否存在。在下面的示例中，切片 people 会被填充为 Person 值。每个 Person 都有一个 Name 以及一个 Likes 切片。该示例创建了一个映射，用于将每个点赞与它所点赞的 people 切片关联起来。
```
type Person struct {
    Name  string
    Likes []string
}
var people []*Person

likes := make(map[string][]*Person)
for _, p := range people {
    for _, l := range p.Likes {
        likes[l] = append(likes[l], p)
    }
}
```
打印喜欢奶酪的人的名单：
```
for _, p := range likes["cheese"] {
    fmt.Println(p.Name, "likes cheese.")
}
```

打印喜欢培根的人数：
```
fmt.Println(len(likes["bacon"]), "people like bacon.")
```
请注意，由于 range 和 len 都将空切片视为零长度的切片，后两个示例即使在没人喜欢奶酪或培根的情况下也能正常工作（不过这种情况可能不太可能发生）。

## 关键类型
如前所述，映射键可以是任何类型且具备可比较性。语言规范对此有明确规定，但简而言之，可比较类型包括布尔型、数值型、字符串型、指针型、通道型和接口类型，以及仅包含这些类型的结构体或数组。值得注意的是，该列表中并未包含切片、映射和函数；这些类型无法使用 == 进行比较，也不宜用作映射键。

显然，字符串、整数以及其他基本类型都应当可以作为映射键，但或许不太意外的是结构体键。结构体可用于以多个维度作为键来标识数据。例如，这个映射表可以用来按国家统计网页访问量：`hits := make(map[string]map[string]int)`。

这是字符串到（ string 到 int ）的映射。外层映射中的每个键都是指向包含其自身内映射的网页的路径。每个内映射键都是一个双字母国家代码。该表达式用于获取澳大利亚人加载文档页面的次数：`n := hits["/doc/"]["au"]`。

不幸的是，在添加数据时，这种方法会变得难以处理，因为对于给定的外层键，你必须检查内部映射是否存在，并在需要时创建它：
```
func add(m map[string]map[string]int, path, country string) {
    mm, ok := m[path]
    if !ok {
        mm = make(map[string]int)
        m[path] = mm
    }
    mm[country]++
}
add(hits, "/doc/", "au")
```
另一方面，采用带有结构键的单一map的设计则消除了所有这些复杂性：
```
type Key struct {
    Path, Country string
}
hits := make(map[Key]int)
```
当越南人访问主页时，递增（并可能创建）相应的计数器只需一行代码：`hits[Key{"/", "vn"}]++`。
同样很容易看出有多少瑞士人读过这份说明：`n := hits[Key{"/ref/spec", "ch"}]`。

## 并发
映射并非适用于并发使用的对象：其并未定义当你同时读写它们时会发生什么。如果你需要由并发执行的 goroutine 同时从映射中读取和写入数据，则这些访问必须通过某种同步机制进行协调。保护映射的一种常见方式就是使用 sync.RWMutex。

该声明声明一个 counter 变量，该变量是一个匿名结构体，包含一个映射和一个嵌入的 sync.RWMutex 。
```
var counter = struct{
    sync.RWMutex
    m map[string]int
}{m: make(map[string]int)}
```
第一组花括号：定义结构体字段。第二组花括号：创建结构体值，并给字段赋值。


从计数器读取时，获取读取锁：
```
counter.RLock()
n := counter.m["some_key"]
counter.RUnlock()
fmt.Println("some_key:", n)
```
要写入计数器，获取写锁：
```
counter.Lock()
counter.m["some_key"]++
counter.Unlock()
```

## 迭代顺序
在使用范围循环对映射进行迭代时，迭代顺序并未被指定，也不保证在每次迭代之间保持一致。如果你需要稳定的迭代顺序，就必须维护一个单独的数据结构来指定该顺序。这个示例使用了单独的已排序键切片，以按键顺序打印 map[int]string ：
```
import "sort"

var m map[int]string
var keys []int
for k := range m {
    keys = append(keys, k)
}
sort.Ints(keys)
for _, k := range keys {
    fmt.Println("Key:", k, "Value:", m[k])
}
```











