# 结构体
自定义数据类型，将相关字段归入单一名称下。与类相似，但方法需单独定义。可用于创建复杂数据模型、组织信息、定义应用程序数据结构。通过点表示法访问字段，可传递给函数。是面向对象设计的基础。

> 讲解一下：Go 支持面向对象编程，但不是传统的面向对象语言。​ Go 没有 class 和继承，而是通过 struct、方法、接口和组合来实现面向对象设计。

Go 的面向对象特征主要包括：
* 封装：通过首字母大小写控制可见性。首字母大写表示导出，小写表示包内私有。
* 结构体：使用 struct 表示数据类型，作用类似于其他语言中的类。
* 方法：可以为结构体定义方法。

```
type User struct {
    Name string
}

func (u User) SayHello() {
    fmt.Println("Hello,", u.Name)
}
```

接口：Go 通过隐式实现接口来支持多态，不需要显式声明 implements。
```
type Speaker interface {
    SayHello()
}
```
只要某个类型拥有 SayHello() 方法，它就自动实现了 Speaker 接口。组合：Go 不支持传统类继承，通常使用结构体嵌入实现代码复用和行为组合。

因此，更准确地说：Go 是支持面向对象编程思想的多范式语言，但它采用的是结构体、接口和组合，而不是类与继承体系。​

struct 是一个字段集合。
```
package main

import "fmt"

type Vertex struct {
	X int
	Y int
}

func main() {
	fmt.Println(Vertex{1, 2})
}
// outputs: {1 2}
```

## 结构标签与 JSON

### 背景
结构体标签使用反引号包裹的键值对来提供字段的元数据。JSON 标签可用于控制字段名称、省略空字段或跳过字段。示例：\`json:"name,omitempty"\`。这对于 API 和数据序列化格式来说至关重要。
Go 提供了可通过反射发现的结构标签。这些在标准库中，在 JSON/XML 及其他编码包中有着广泛的应用。

> 解释一下：Go 的结构体标签很有用，但不同第三方包可能会使用同一个标签名，容易产生冲突。​

Go 的结构体标签，就是写在字段后面的字符串，例如：
```
type User struct {
    Name string `json:"name" db:"user_name"`
}
```
这里：json:"name" 是给 JSON 编解码使用的；db:"user_name" 是给数据库映射工具使用的。Go 本身并不规定所有标签的含义。它只负责把标签保存下来，其他包通过反射读取它：`field.Tag.Get("json") field.Tag.Get("db")`。因此，很多不同类型的工具都可以定义自己的标签。例如：
```
type User struct {
    ID   int    `json:"id" bson:"_id" validate:"required"`
    Name string `json:"name" db:"user_name"`
}
```
其中：json 可能由 encoding/json 使用；bson 可能由 MongoDB 驱动使用；validate 可能由参数校验库使用；db 可能由数据库映射库使用。

上面主要想说的是：Go 提供了结构体标签；JSON、XML 等标准库使用了它；社区发现这种方式很方便，于是 ORM、数据库驱动、校验库、配置解析库等第三方包也大量使用；使用者越来越多后，不同包可能不约而同地使用相同的标签名；所以建立了一个“知名结构体标签列表”，记录每个标签通常由哪个包使用。

这里的“冲突”不一定是程序立刻报错，而是指标签名的含义可能不统一。比如某个包使用 name 表示数据库列名，另一个包也使用 name，但表示配置文件中的字段名。于是开发者看到：
```
type User struct {
    Name string `name:"username"`
}
```
就不容易知道这个 name 到底是给哪个包使用的。所以，并不是在介绍结构体标签的具体语法，而是在解释：为什么需要维护一份常见标签名称和对应使用者的清单。​

### 问题描述
由于 Go 的使用增加，以及由此产生的 Go 结构体标签，冲突不可避免。

### 解决方案
以下列表是尽可能记录那些可供公众使用的、由软件包所使用的知名结构标签的最佳尝试。
通过调用`https://pkg.go.dev/reflect#StructTag.Get`并传入该标签作为 key 参数来提取 Struct 标签。
本包的文档链接为：`https://pkg.go.dev`。

列表条目可由任何创建包含新标签的公共包的人添加。当该包的文档链接不再正常工作时，或者该包的作者提出要求时，可以移除列表条目。

这里的“解决方案”不是从技术上阻止标签冲突，而是建立一份公开登记表，帮助开发者查清楚每个标签通常由谁使用。​
前面的“问题”是：Go 允许任何包定义任意结构体标签。例如：

```
type User struct {
    Name string `json:"name" db:"user_name" validate:"required"`
}
```

Go 本身并不知道 json、db、validate 分别代表什么。真正理解这些标签的是相关的第三方包：json：JSON 编解码包；db：数据库映射包；validate：字段校验包。随着包越来越多，可能出现两个包使用同一个标签名，或者开发者看到一个标签却不知道它属于哪个包。Go 语言本身并没有提供一个“标签注册中心”来自动解决这个问题。

所以 Wiki 提出的方案实际上是：把公共 Go 包已经使用的标签名称和对应的文档地址记录下来。​例如列表中有：
| 标签 | 对应文档 |
| --- | --- |
| json | encoding/json |
| bson | MongoDB 驱动 |
| validate | validator |
| xml | encoding/xml |

这样，当你看到：
```
type User struct {
    Name string `validate:"required"`
}
```

就可以在这份列表中查到：validate 通常是由 go-playground/validator 这类包使用的，然后进一步阅读它的文档，了解 required 的含义。
解决的是“发现和查阅困难”，而不是“运行时冲突”。可以这样区分：

```
技术机制：Go 允许多个标签并存，并通过反射读取它们
实际问题：开发者不知道某个标签属于哪个包、是什么意思
Wiki 方案：维护标签名称 → 包文档的对应关系
```

Go 无法阻止不同包使用相同的结构体标签名，于是社区维护一份公开清单，帮助开发者识别常见标签及其来源。​另外，这份清单并不意味着每个标签都能随便混用。真正使用某个标签时，仍然应该以对应包的文档为准。

## 结构体嵌入
结构体嵌入是指在一个结构体中嵌套另一个结构体且不指定字段名，让被嵌入的字段可以直接访问。它遵循 Go 语言“组合优于继承”的设计理念，实现基于组合的设计方式，支持灵活、可复用的组件。

Go 的结构体嵌入（struct embedding）​，可以理解为“把一个结构体作为另一个结构体的匿名字段嵌入进去”。嵌入后，外层结构体可以直接访问内层结构体的字段和方法。例如：
```
package main

import "fmt"

type Person struct {
    Name string
    Age  int
}

func (p Person) Introduce() {
    fmt.Printf("我是 %s，今年 %d 岁\n", p.Name, p.Age)
}

type Employee struct {
    Person       // 匿名嵌入 Person
    EmployeeID string
}

func main() {
    employee := Employee{
        Person: Person{
            Name: "小明",
            Age:  25,
        },
        EmployeeID: "E1001",
    }

    // 直接访问被嵌入结构体的字段
    fmt.Println(employee.Name)
    fmt.Println(employee.Age)

    // 直接调用被嵌入结构体的方法
    employee.Introduce()

    // 访问外层结构体自己的字段
    fmt.Println(employee.EmployeeID)
}
```
输出：
```
小明
25
我是 小明，今年 25 岁
E1001
```
这里的关键是：
```
type Employee struct {
    Person
    EmployeeID string
}
```

Person 没有写字段名，因此它是一个匿名嵌入字段。正常情况下，访问 Person 的字段需要这样写：
```
employee.Person.Name
employee.Person.Age
```
但 Go 允许省略中间的 Person：
```
employee.Name
employee.Age
```
这就是所谓的字段提升。Person 的方法也会被提升，所以可以直接调用：`employee.Introduce()`。不过，结构体嵌入并不等同于传统面向对象语言中的继承。Employee 只是复用了 Person 的字段和方法，并不是严格意义上的“Employee 继承 Person”。这种设计体现了 Go 更强调的理念：组合优于继承。如果两个结构体中存在同名字段，外层结构体的字段优先：
```
type Person struct {
    Name string
}

type Employee struct {
    Person
    Name string
}

func main() {
    employee := Employee{
        Person: Person{Name: "Person 的名字"},
        Name:   "Employee 的名字",
    }

    fmt.Println(employee.Name)        // Employee 的名字
    fmt.Println(employee.Person.Name) // Person 的名字
}
```
因此，结构体嵌入的主要作用是：复用已有类型的字段和方法，同时保持结构清晰、灵活，避免传统继承体系带来的复杂性。​



