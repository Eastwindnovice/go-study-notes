# Go语言介绍

由Google开发的静态类型、编译型编程语言。专门为简洁、并发和性能表现而设计的语言。具备垃圾回收（GC）、强类型、高效编译特性，并内置基于 goroutine 和 channel 的并发能力。非常适合后端服务、CLI工具和分布式系统 。 Go的并发机制让写出来的程序可以充分利用多核计算机与联网计算机的性能，而且它的新型系统支持灵活且模块化的程序构建。Go 可快速编译为机器码，同时兼具垃圾回收的便利性与运行时反射的强大能力。它是一种快速、静态类型、编译型语言，但感觉上像动态类型、解释型语言。

## 为什么使用Go？

Go语言能够凭借单个二进制文件部署并且还具有卓越的性能，内置并发、快速编译和全面的标准库。语法简单易学而且易于维护，Go擅长Web服务，微服务，CLI工具和系统软件。

## Go语言的历史
由 Griesemer、Pike 和 Thompson 于 2007 年在 Google 创建，2009 年对外发布，1.0 版本于 2012 年推出。关键的里程碑事件是关键里程碑包括模块（Go 1.11） 和 泛型（Go 1.18）。专门为了兼顾效率和简洁性的大规模软件开发。

## 搭建环境
> Go编程语言下载和安装链接：https://go.dev/doc/install

从官方网站安装Go，配置PATH，并搭建工作区。配置支持Go的编辑器（如VS Code、GoLand、Vim/Emacs）。使用模块进行依赖管理。在终端输入`go version`指令验证安装情况，并用简单程序进行测试。
![go version](images/go-version.png)

## 用Go语言写hello world
用于演示基础结构的经典首个程序：包含 main 包、导入 fmt 包，以及调用 fmt.Println() 的 main() 函数。可帮助学习者掌握 Go 语言语法、编译与执行方法，并验证开发环境配置是否完成，是 Go 语言学习的入门起点。

### 写一些代码

> 代码相关的文件在这个仓库地址里：

首先可以创建一个空文件，在空文件夹开始代码编写。![empty file](images/empty-file.png)

**注意：当你的代码导入其他模块中包含的包时，你需要通过代码自身的模块来管理这些依赖项。该模块由一个 go.mod 文件定义，该文件会跟踪提供这些包的模块。该 go.mod 文件会随你的代码一同留存，包括在你的源代码仓库中也会保留该文件。要通过创建 go.mod 文件为代码启用依赖跟踪，请运行 go mod init 命令，并为其指定代码所属模块的名称。该名称即为模块的模块路径。**  在实际开发中，模块路径通常就是存放源代码的仓库位置。例如，模块路径可以是 github.com/mymodule。如果你打算发布模块供他人使用，模块路径必须是 Go 工具能够下载到该模块的位置。

因为我这里需要发布到Github上，因此，我在终端根目录输入的指令是
```
go mod init github.com/Eastwindnovice/go-study-notes-learning-code
```
指令输入完毕后效果如下：
![go mod](images/go-mod.png)

其实go的mod你可以理解为 **管理项目的模块信息和依赖关系** 类似于其他语言中的 package.json、pom.xml 或 requirements.txt。 在mod文件里面你能看到两个东西：自己定义的模块路径和go的版本号。

```
module 自己定义的模块路径

go 1.XX
```

然后在你的空文件夹下面创建`hello.go` 文件。并在文件中输入以下代码

```
package main

import "fmt"

func main() {
	fmt.Println("Hello, World!")
}
```

这段Go代码你做了这些事：

* 声明了一个main包（包是一种对函数进行分组的方式，包由同一个目录下的所有文件组成）。
* 你导入了fmt这个包，这个包里面包含了用于格式化文本的函数，包括控制台的打印，这个包是你在安装Go时候得到的其中一个标准库包之一。
* 这段代码你实现了一个main函数打印信息在控制台上，当你使用`go run . ` 命令运行main包，main函数执行默认被实现。

运行` go run . ` 这条命令应该在对应文件路径下面，如下图：
![go hello world](images/go-hello-world.png)

go run 命令是你使用 Go 完成开发工作时会用到的众多 Go 命令之一。可运行这条命令查看其他所有 Go 命令的列表：`go help`

### 调用外部包中的代码
当你需要让代码实现某些可能已经由他人完成的功能时，可以查找对应的软件包，其中包含可直接在你代码中使用的函数。

你可以直接访问`pkg.go.dev`这个网址去搜索对应的包，具体以quote这个包作为示例：
![pkg go dev](images/go-pkg-dev-quote.png)
搜索完之后在第一个quote包下的v1版本点开，我们就能看到对这个包详细的介绍。
![quote detail](images/quote-detail.png)

一般来说对于这种Go语言对于包的讲解页面，科学观看的方法如下：
* 先看导入路径，了解怎么导入，以quote为例，导入语法为 ` import "rsc.io/quote" `
* 看 README 和 Overview：这个包是干什么的。 比如quote包这里说了，这个包收集简短精辟的语句。README 还说明，它是 Go 包版本管理的一个演示项目。
* 看 Index：这个包提供了什么。 index 是文档目录，可以先扫一眼，了解包对外提供的功能。
* 看 Function：怎么调用、返回什么。 
* 留意版本提示，页面顶部提示。
* 上手实践一波，跑一个最小demo
* 想知道内部怎么实现，就看源码。在页面最底部有一个可以查看全部源码的按钮。

当你引入了quote包之后，会出现报红的错误，因为当前还没有这个包，需要下载。当你想要使用外部的模块的时候，你需要通过`go mod tidy` 指令来添加依赖，并且生成一个go.sum文件用于验证该依赖模块。然后生成如下图所示内容：
![go mod tidy](images/go-mod-tidy.png)
然后之后在执行`go run .` 这个命令，就可以看到我们选中的名言是什么了。

## 创建Go模块

### 启动一个其他人能使用的模块
首先创建一个 Go 模块。在模块中，你会将一个或多个相关的包组合在一起，形成一组独立且实用的功能。例如，你可以创建一个包含多个包的模块，这些包自带用于财务分析的函数，方便其他编写金融应用的开发者直接使用。有关模块开发的更多信息，请参阅模块的[开发与发布](https://go.dev/doc/modules/developing)。

Go 代码被分组为包，而包又被分组为模块。你的模块指定了运行你的代码所需的依赖项，包括 Go 版本以及它所需的其他模块的集合。

当您向模块添加或改进功能时，会发布该模块的新版本。编写代码调用模块中函数的开发者可以导入该模块更新后的包，并在将其投入生产使用之前使用新版本进行测试。

在当前introduction文件夹下面，创建一个`greetings.go`文件，然后输入下面示例代码：
```
package greetings

import "fmt"

// Hello returns a greeting for the named person.
func Hello(name string) string {
    // Return a greeting that embeds the name in a message.
    message := fmt.Sprintf("Hi, %v. Welcome!", name)
    return message
}
```
这是你模块的第一个代码。它会向任何请求该代码的调用者返回一条问候语。在下一步中，你将编写调用此函数的代码。
在这串代码中，你声明了一个 greetings 包以收集相关函数。实现 Hello 函数以返回问候语。该函数接受一个 name 参数，其类型为 string 。该函数还返回一个 string 。在 Go 语言中，以大写字母开头的函数名可以由不在同一包中的函数调用。这在 Go 中被称为导出名称。声明一个 message 变量来存放你的问候语。在 Go 语言中，:= 运算符是在一行内声明和初始化变量的快捷方式（Go 语言使用右侧的值来确定变量的类型）。走弯路的话，你可能会这样写：

```
var message string
message = fmt.Sprintf("Hi, %v. Welcome!", name)
```
使用 fmt 包的 Sprintf 函数来创建问候消息。第一个参数是格式字符串，而 Sprintf 会将 name 参数的值替换为 %v 格式动词。填入 name 参数的值即可完成问候文本。将格式化好的问候语文本返回给呼叫方。

（**注意：在 Go 语言中，如果一个名称以大写字母开头，就会被导出。在导入包时，您只能参考其导出名称。任何“未导出”的名称都无法从包的外部访问。也就是说小写字母开头就是私有的，大写就是公共的** ）

### 从另一个模块调用你的代码
你创建了一个 greetings 模块。在本节中，你将编写代码来调用你刚刚编写的 Hello 函数。你将编写可以作为应用程序执行的代码，并且这些代码会调用 greetings 模块中的代码。

这里需要注意一点：**Go 不允许同一文件夹混两个 package。** 因此你需要额外创建一个文件夹，再把greetings.go文件放进去。如下图所示：
![go package unique](images/go-package-unique.png)

这里要明确的另一个点是，由于你之前在go.mod 文件中定义的模块路径，这边要想引入自定义的包功能的话需要加上这个go.mod的模块路径，因为我这边的go.mod是定义在整个根目录下面的。也就是如下图所示样子：
![go module path](images/go-module-path.png)

你需要将以下这个代码添加到你的hello.go 文件中去：
```
package main

import (
	"fmt"

	"rsc.io/quote"

	"github.com/Eastwindnovice/go-study-notes-learning-code/introduction/greetings"
)

func main() {
	fmt.Println("Hello, World!")
	fmt.Println(quote.Go())
	message := greetings.Hello("Gladys")
	fmt.Println(message)
}
```
在上面的代码中，你声明了一个main 包。在 Go 语言中，作为应用程序执行的代码必须位于 main 包中。导入三个包： github.com/Eastwindnovice/go-study-notes-learning-code/introduction/greetings 和 fmt 这个包 以及quote包。这能让你的代码访问到这些包中的函数。导入 github.com/Eastwindnovice/go-study-notes-learning-code/introduction/greetings （你之前创建的模块中包含的包）能让你访问到 Hello 这个函数。你还导入了 fmt ，其中包含用于处理输入和输出文本的函数（例如将文本打印到控制台）。通过调用 greetings 包的 Hello 函数获取问候信息。

编辑 hello 模块以使用你本地的 greetings 模块。然后在introduction/ 文件路径下执行 `go run .` 命令，看看终端输出结果：
![go greetings module path go mod edit -replace](images/go-terminal-greetings.png)

### 返回并处理错误
处理错误是健壮代码的一个基本特性。在本节中，你将添加一些代码，从 greetings 模块返回一个错误，然后在调用方中处理该错误。
如果你不知道该向谁打招呼，就没必要回送问候语。如果名字为空，就向对方返回错误信息。将以下代码复制到 greetings.go 文件中并保存文件。
```
package greetings

import (
	"errors"
	"fmt"
)

func Hello(name string) (string, error) {
	if name == "" {
		return "", errors.New("empty name")
	}
	message := fmt.Sprintf("Hello, %v. Welcome!", name)
	return message, nil
}
```
在这个代码中，你修改该函数，使其返回两个值：一个 string 和一个 error 。调用方会检查第二个值，以判断是否发生了错误。（任何 Go 函数都可以返回多个值。更多内容请参见[《Effective Go》](https://go.dev/doc/effective_go#multiple-returns)）。导入 Go 标准库 errors 包，以便你可以使用其 errors.New 函数。添加一个 if 语句来检查无效请求（即名称应为空字符串的地方），如果请求无效则返回错误。 errors.New 函数返回一个 error ，其中包含你的消息。在成功返回中作为第二个值添加 nil （表示无错误）。这样，调用者就能知道该函数成功了。

然后在hello.go文件中，处理 Hello 函数返回的错误，以及非错误值。
```
package main

import (
	"fmt"

	"rsc.io/quote"

	"github.com/Eastwindnovice/go-study-notes-learning-code/introduction/greetings"

	"log"
)

func main() {
	fmt.Println("Hello, World!")
	fmt.Println(quote.Go())

	log.SetPrefix("greetings: ")
	log.SetFlags(0)
	message, err := greetings.Hello("")
	if err != nil {
		log.Fatal(err)
	}

	fmt.Println(message)
}
```
在代码中，你配置 log 包以便在其日志消息的开头打印命令名称（“greetings:”），且不包含时间戳或源文件信息。将两个 Hello 返回值，包括 error ，分别赋值给变量。将 Hello 参数从 Gladys 的名字改为空字符串，这样你就可以尝试你的错误处理代码。寻找一个非零 error 值。在这种情况下，继续下去毫无意义。使用标准库中的 log package 函数来输出错误信息。如果出现错误，则使用 log 包的 Fatal 函数来打印错误并停止程序。运行 hello.go 以确认代码能够正常运行。
![error empty nil](images/error-empty-log.png)

这就是 Go 中的常见错误处理方式：将错误作为值返回，以便调用方可以检查它。

### 返回一个随机问候语
你将修改代码，使其不再每次都返回一条单独的问候语，而是返回几种预定义的问候语之一。因此，你将使用 Go 切片。切片类似于数组，不同之处在于，当你添加和移除元素时，其大小会动态变化。切片是 Go 最实用的类型之一。你将添加一个小型切片来容纳三条问候消息，然后让你的代码随机返回其中一个消息。
```
package greetings

import (
	"errors"
	"fmt"
	"math/rand"
)

func Hello(name string) (string, error) {
	if name == "" {
		return name, errors.New("empty name")
	}
	// message := fmt.Sprintf("Hello, %v. Welcome!", name)
	message := fmt.Sprintf(randomFormat(), name)
	return message, nil
}

func randomFormat() string {
	formats := []string{
		"Hi, %v. Welcome!",
		"Great to see you, %v!",
		"Hail, %v! Well met!",
	}
	return formats[rand.Intn(len(formats))]
}
```
在代码中，你添加一个 randomFormat 函数，该函数返回一个随机选定的问候消息格式。请注意， randomFormat 以小写字母开头，因此只能在其自身的包中的代码中访问它（换句话说，它不是导出的）。在 randomFormat 中，声明一个包含三种消息格式的 formats 切片。声明切片时，括号中省略其大小，如下所示： []string 。这告诉 Go 该切片所基于的数组大小可以动态改变。使用 math/rand 包来生成随机数，用于从切片中选择某个项目。在 Hello 中，调用 randomFormat 函数以获取你将返回的消息格式，然后结合该格式和 name 值来创建消息。像之前一样返回该消息（或错误）。

然后在hello.go 中修改你的代码，如下所示：
```
package main

import (
	"fmt"

	"rsc.io/quote"

	"github.com/Eastwindnovice/go-study-notes-learning-code/introduction/greetings"

	"log"
)

func main() {
	fmt.Println("Hello, World!")
	fmt.Println(quote.Go())

	log.SetPrefix("greetings: ")
	log.SetFlags(0)
	message, err := greetings.Hello("Sam")
	if err != nil {
		log.Fatal(err)
	}

	fmt.Println(message)
}
```
![slice-rand-greetings](images/slice-rand-greetings.png)

### 向多人致以问候回信
在最后修改中，你将修改模块代码，添加支持在一次请求中获取多人的问候语。换句话说，你将处理多值输入，然后将该输入中的值与多值输出配对。为此，你需要将一组姓名传递给一个函数，该函数能够为其中每一个人返回一条问候语。

但有个问题。将 Hello 函数的参数从单个名称改为一组名称，会改变该函数的签名。如果你已经发布了 greetings 模块，且用户已经编写了调用 Hello 的代码，那么这一改动会破坏他们的程序。

**在这种情况下，更好的选择是编写一个新函数，并使用不同的名称。这个新函数将接受多个参数。这样既能保留旧函数以便向后兼容。** 
```
package greetings

import (
	"errors"
	"fmt"
	"math/rand"
)

func Hello(name string) (string, error) {
	if name == "" {
		return name, errors.New("empty name")
	}
	// message := fmt.Sprintf("Hello, %v. Welcome!", name)
	message := fmt.Sprintf(randomFormat(), name)
	return message, nil
}

func Hellos(names []string) (map[string]string, error) {
	messages := make(map[string]string)
	for _, name := range names {
		message, err := Hello(name)
		if err != nil {
			return nil, err
		}
		messages[name] = message
	}
	return messages, nil
}

func randomFormat() string {
	formats := []string{
		"Hi, %v. Welcome!",
		"Great to see you, %v!",
		"Hail, %v! Well met!",
	}
	return formats[rand.Intn(len(formats))]
}
```

在此代码中，你将添加一个Hellos 函数，其参数为名称切片而非单个名称。此外，你将其返回类型之一从 string 改为 map ，以便可以返回映射到问候消息的名称。让新的 Hellos 函数调用现有的 Hello 函数。这有助于减少重复工作，同时让这两个函数都保留原样。创建一个 messages 映射，将接收到的每个名称（作为键）与生成的消息（作为值）关联起来。在 Go 语言中，你使用以下语法初始化映射： make(map[key-type]value-type) 。你可以通过 Hellos 函数将该映射返回给调用方。关于映射的更多信息，请参阅 Go 博客上的[“Go 映射实战”](https://go.dev/blog/maps)。遍历函数接收到的名称，检查每个名称是否都有非空值，然后为每个名称关联一条消息。在这个 for 循环中， range 返回两个值：当前项在循环中的索引以及该项的值的副本。你不需要索引，因此使用 Go 的空标识符（下划线）来忽略它。更多内容请参见《Effective Go》中的[空标识符](https://go.dev/doc/effective_go#blank)。

在你的 hello.go 调用代码中，传入一个名字slice，然后打印你返回的 names/messages 映射中的内容。
在hello.go中，修改你的代码如下：
```
package main

import (
	"fmt"

	"rsc.io/quote"

	"github.com/Eastwindnovice/go-study-notes-learning-code/introduction/greetings"

	"log"
)

func main() {
	fmt.Println("Hello, World!")
	fmt.Println(quote.Go())

	log.SetPrefix("greetings: ")
	log.SetFlags(0)
	names := []string{"Gladys", "Samantha", "Darrin"}

	// message, err := greetings.Hello("Sam")
	messages, err := greetings.Hellos(names)
	if err != nil {
		log.Fatal(err)
	}

	// fmt.Println(message)
	fmt.Println(messages)
}
```
有了这些变化，你将：创建一个 names 变量，作为包含三个名称的切片类型。将 names 变量作为 Hellos 函数的参数传递。

输出应是对该映射的字符串表示形式，将名称与消息关联起来，类似如下内容：

![map nil has error](images/multi-greetings-map.png)

介绍了用于表示名称/值对的映射。还介绍了通过为模块中的新功能或变更功能实现新函数来保持向后兼容性的思路。关于向后兼容性的更多信息，请参阅[“使您的模块保持兼容”](https://go.dev/blog/module-compatibility)。



## Go语言常用命令
用于管理 Go 源代码的核心工具，提供统一接口来完成编译、测试、格式化及依赖管理，内置 build、run、test、fmt、mod 等子命令，可自动覆盖完整开发工作流。

### 命令文档
Go 语言提供了一整套用于构建和处理其源代码的程序。该套件中的程序通常不会直接运行，而是通过 go 命令来调用。

运行这些程序最常见的方式是将其作为 go 命令的子命令，例如 go fmt。以这种方式运行时，命令会针对完整的 Go 语言源代码包执行操作，由 go 程序调用底层二进制文件，并传入适合包级处理的对应参数。

这些程序也可以使用 go tool 子命令（例如 go tool cgo），以独立二进制文件的形式运行，且无需修改参数。对于大多数命令而言，这种方式主要用于调试。部分命令（如 pprof）仅能通过 go tool 子命令调用。
Go 的安装过程还会安装一个名为 gofmt 的可执行文件，它与 go fmt 等效，因为该工具被频繁引用。

这里既有go fmt，又有 gofmt 主要区别在于**处理对象和使用方式。** 
go fmt 按 Go 的包来工作。比如 `go fmt ./...` 中的 `./...` 是 Go 的包匹配模式，通常用来选择当前目录及其子目录下的包。go 命令会找到相应的源代码，再调用格式化工具处理。

gofmt 则是独立工具，可以更直接地指定文件或目录，也提供更细的选项。例如：
```
gofmt -d main.go
```
这会显示格式化前后的差异，而不是直接修改文件。以下是go官方的命令工具箱，想要看各个工具详细命令点击对应工具名就可以实现跳转了。这里初学者应该先看常见使用方式，而不是一口气吃成胖子。

| 工具 | 主要用途 | 常见使用方式 |
|---|---|---|
| [go](https://pkg.go.dev/cmd/go) | 管理Go源代码 | go build、go test等 |
| [cgo](https://pkg.go.dev/cmd/cgo) | 让Go程序能够调用C代码 | 通常由go命令在构建时处理 |
| [cover](https://pkg.go.dev/cmd/cover) | 创建和分析测试覆盖率相关信息 | go test -cover、go tool cover|
| [fix](https://pkg.go.dev/cmd/fix) | 帮助更新使用旧特性或旧写法的 Go 代码 | go fix |
| [fmt](https://pkg.go.dev/cmd/gofmt) | 格式化Go源代码 | go fmt 或 gofmt |
| [doc](https://pkg.go.dev/cmd/doc) | 查看 Go 包、类型、函数等的文档 | go doc |
| [vet](https://pkg.go.dev/cmd/vet) | 检查代码中一些可疑写法 | go vet |

### Go的包

> 这是一个Go命令行工具的参考手册。日常开发不需要记住全部内容，重点是掌握从创建项目、管理依赖到运行、测试和构建的常用命令。其他的命令有需要按需学习：https://pkg.go.dev/cmd/go

Go 是用于管理 Go 源代码的工具。用法格式：
```
go <command> [arguments]
```

一般常用到的命令搭配对应的流程如下：
* 新建项目时，在项目目录运行：`go mod init 自定义的模块路径`
* 在包含main包的程序目录中：`go run .`
* 需要生成可执行文件时：`go build -o myapp.exe .` 其中 -o 参数用来指定输出文件名。
* 需要管理项目依赖时：`go get 对应路径@版本号` go get 用于添加或调整项目依赖，也可以指定版本。然后是`go mod tidy` 命令，该命令会整理go.mod 和 go.sum，补充需要的依赖并移除不再需要的依赖。需要特别区分的是：**现在的 go get 主要用于管理依赖；安装命令行工具应使用 go install。** 
* 格式化、检查和测试：```go fmt ./... 和 go vet ./... 以及 go test ./... ``` `./...`表示当前目录及其子目录下匹配的包。这三条命令分别用于格式化代码、检查常见可疑问题、运行测试。注意，go fmt 会直接修改需要格式化的源文件；go vet 也不能代替测试。


如果当你忘记一些命令或者内容时候，你可以在终端输入`go help <command>`命令来获取更多信息。如果想要查阅某一类主题的话，可以使用命令`go help <topic>`查看更多信息。

如果当你发现Go语言相关的bug时候，你可以在终端输入`go bug`命令来提交issue给Go语言官方开源仓库。

#### 编译包和依赖项

当你需要编译包和依赖项时候，你可以使用`go build [-o output] [build flags] [packages]` 指令进行。方括号表示可选，输入命令时不用写方括号。go build 会编译指定的 Go 包及其依赖；对于可执行程序，通常会生成一个二进制文件，但不会像 go install 那样把它安装到指定目录。

下面是各部分可选参数作用：
| 部分 | 作用 |
|-|-|
|-o output | 指定输出文件名或输出目录 |
|build flags | 控制构建方式的其他选项，例如打印详细过程、启用竞态检测。|
|packages| 指定要构建的包，可以是当前目录、其他目录、包路径，或同一目录下的一组 .go 文件。省略时默认构建当前目录的包。|

[build flags] 不是需要原样输入的参数，而是代表一组可选标志，例如 -v、-x 和 -race。

例如，**构建当前目录** 的指令是`go build`。 如果当前目录是 main 包，会生成可执行文件；默认文件名通常取自包路径的最后一部分。Windows 下会带 .exe 后缀。

如果要指定文件输出名，可以使用命令`go build -o 文件名`，也可以制动输出路径`go build -o ./bin/myapp` 这里的 . 表示当前目录对应的包。

如果你要构建指定目录或整个目录的话，比如说，可以用命令`go build ./xxx./xxx` 这表示构建 ./xxx/xxx 下的包。下面这条命令则构建当前目录及其子目录中的包：`go build ./...`。注意：构建多个包时，默认主要用于检查它们能否成功编译，不会自动为每个 main 包生成一个可执行文件。

如果要构建指定的源文件。可以使用命令`go build -o myapp main.go helper.go` 把同一目录下列出的文件作为一个包构建。此时只使用命令中列出的 Go 源文件，不会自动加入同目录中未列出的其他 .go 文件。

下面是常用的构建标志

| 标志 | 作用 | 示例 |
| --- | --- | --- |
| -v | 打印正在编译的包名。 | go build -v ./... |
| -x | 打印构建过程中执行的命令，便于排查问题。 | go build -x . |
| -n | 打印将要执行的命令，但不实际执行。 | go build -n . |
| -race | 启用数据竞态检测；仅部分平台支持，程序运行开销也会增加。 | go build -race -o myapp . |
| -tags | 指定额外的构建标签，用于选择满足对应构建约束的文件。 | go build -tags=integration . |
| -trimpath | 从生成的可执行文件中移除本地文件系统路径。 | go build -trimpath -o myapp . |
| -ldflags | 向链接器传递参数。 | go build -ldflags="-s -w" -o myapp . |
| -a | 强制重新构建原本已是最新状态的包。 | go build -a . |

其中，-ldflags="-s -w" 常用于减小二进制文件体积，但会移除调试相关信息，因此可能影响调试。
完整的参数说明可以在本地运行：`go help build`

Build 命令会编译导入路径所指定的包及其依赖项，但不会安装编译生成的结果。
如果 build 的参数是来自同一目录的 .go 文件列表，build 会将它们视为指定单个包的源文件列表。
编译软件包时，build 会忽略以“_test.go”结尾的文件。

编译单个 main 包时，build 命令会将生成的可执行文件输出为以包导入路径中最后一个非主版本号组件命名的文件。生成 Windows 平台的可执行文件时会自动添加 `.exe` 后缀。因此执行 `go build example/sam` 会生成 `sam` 或 `sam.exe`；执行 `go build example.com/foo/v2` 会生成 `foo` 或 `foo.exe`，而非 `v2.exe`。

通过一组 .go 文件编译软件包时，可执行文件会以第一个源文件的名称命名。执行 'go build ed.go rx.go' 命令会生成名为 'ed' 或 'ed.exe' 的可执行文件。

当编译多个包或单个非主包时，build 命令会编译这些包但丢弃生成的目标文件，仅用于验证这些包能否正常构建。

-o 标志会强制 build 将生成的可执行文件或目标文件写入指定的输出文件或目录，而非按照前两段所述的默认行为执行。如果指定的输出路径是已存在的目录，或以斜杠、反斜杠结尾，则所有生成的可执行文件都将写入该目录。

#### 删除对象文件和缓存文件

用法：`go clean [-i] [-r] [-cache] [-testcache] [-modcache] [-fuzzcache] [build flags] [packages]`

清除测试结果缓存的指令是`go clean -testcache`。

清除构建缓存的常用命令是`go clean -cache`。

清除整个模块下载缓存的命令是`go clean -modcache`。（这条命令影响较大，日常开发不需要频繁执行。​）

**多数情况下，遇到测试结果缓存问题，优先考虑：** `go test -count=1 ./...` 
它只针对这次测试禁用结果缓存，不需要先清空整个缓存。

#### 显示包或符号的文档

用法：`go doc [doc flags] [package|[package.]symbol[.methodOrField]]`

查看 fmt 包的文档。`go doc fmt`。

查看 fmt.Println 的说明。`go doc fmt.Println`。

查看该符号对应的源码。想快速确认一个函数的参数和作用时，go doc 很方便。`go doc -src fmt.Println`。

#### 打印 Go 环境信息
查看当前使用的 Go 版本。`go version`。

查看 Go 环境配置。`go env`。

输出较多时，可以只看关心的变量：
```
go env GOPATH
go env GOBIN
go env GOPROXY
go env GOOS GOARCH
```

#### 应用静态检查员建议的修复方案
用法：`go fix [build flags] [-fixtool prog] [fix flags] [packages]`

查看不同的修复的代码差别命令。`go fix -diff`

#### Gofmt（重新格式化）包源代码
用法：`go fmt [-n] [-x] [packages]`

#### 通过处理源文件生成 Go 文件
用法：`go generate [-run regexp] [-n] [-v] [-x] [build flags] [file.go... | packages]`

#### 为当前模块添加依赖项并安装它们
用法：`go get [-t] [-u] [-tool] [build flags] [packages]`

Get 会将命令行参数解析为特定模块版本的包，更新 go.mod 会要求这些版本，并将源代码下载到模块缓存中。

为某个包添加依赖项或将其升级到最新版本：`go get example.com/pkg`

将软件包升级或降级到特定版本：`go get example.com/pkg@v1.2.3`

移除对模块的依赖并降级需要它的模块：`go get example.com/mod@none`

#### 编译并安装包和依赖项
用法：`go install [build flags] [packages]` 

Install 会编译并安装由导入路径指定的包。

#### 列出包或模块
用法：`go list [-f format] [-json] [-m] [list flags] [build flags] [packages]`

#### 模块维护
用法：`go mod <command> [arguments]`

#### 下载模块到本地缓存
用法：`go mod download [-x] [-json] [-reuse=old.json] [modules]`

……

### Go的测试模块
前面我们实现了“[向多人致以问候回信](#向多人致以问候回信)”时候的相关代码，对于一个程序代码，当你的功能开发好之后，我们不要忘记还要进行测试。

#### 添加一个测试
既然你已经把代码稳定地整理好了（顺便说一句，做得相当不错），那就添加一个测试。在开发过程中对代码进行测试，可以暴露那些会在你进行修改时悄然出现的错误。

Go 内置的单元测试支持使得在开发过程中进行测试变得更加容易。具体而言，通过命名约定、Go 的 testing 包以及 go test 命令，你可以快速编写和执行测试。

在 greetings 目录中，创建一个名为 greetings_test.go 的文件。

（**注意：这里之所以以_test.go结尾是因为我们之前说过编译软件包时，build 会忽略以“_test.go”结尾的文件。这也很好理解，因为测试代码仅仅只是纠错，我们的程序最终其实不需要测试代码，而且以_test.go代码命名可以见名知意** ）

以_test.go 结尾的文件会告诉 go test 命令该文件包含测试函数。

在 greetings_test.go 中，粘贴以下代码并保存文件。
```
package greetings

import (
	"regexp"
	"testing"
)

func TestHelloName(t *testing.T) {
	name := "Gladys"
	want := regexp.MustCompile(`\b` + name + `\b`)
	msg, err := Hello("Gladys")
	if !want.MatchString(msg) || err != nil {
		t.Errorf(`Hello("Gladys") = %q, %v, want match for %#q, nil`, msg, err, want)
	}
}

func TestHelloEmpty(t *testing.T) {
	msg, err := Hello("")
	if msg != "" || err == nil {
		t.Errorf(`Hello("") = %q, %v, want "", error`, msg, err)
	}
}
```
在此代码中，你将在与你正在测试的代码处于同一包中实现测试函数。创建两个测试函数来测试 greetings.Hello 函数。测试函数的名称形式为 TestName ，其中 Name 说明了该特定测试的用途。此外，测试函数接受一个指向 testing 包中 testing.T 类型的指针作为参数。你使用该参数的方法来进行测试中的报告和日志记录。

实施两项测试：TestHelloName 调用 Hello 函数，传入一个 name 值，该函数应能据此返回有效的响应消息。如果调用返回错误或意外的响应消息（不包含你传入的名称的那种），则使用 t 参数的 Errorf 方法，在控制台中打印一条消息。
TestHelloEmpty 调用 Hello 函数并传入空字符串。此测试旨在确认你的错误处理功能正常运作。如果调用返回非空字符串或没有错误，则使用 t 参数的 Errorf 方法在控制台输出一条消息。在 greetings 目录的命令行中，运行 go test 命令以执行测试。go test 命令会在测试文件中执行测试函数（其名称以 Test 开头），这些文件名称以_test.go 结尾。你可以添加 -v 标志以获取详细输出，该输出会列出所有测试及其结果。
![go test TestName](images/go-test.png)

如果想看失败的样子的话，可以中断 greetings.Hello 函数以查看失败的测试。TestHelloName 测试函数会检查您作为 Hello 函数参数指定的名称的返回值。若要查看失败的测试结果，请修改 greetings.Hello 函数，使其不再包含该名称。

在 greetings.go 中，请将以下代码替换掉 Hello 函数。请注意，高亮显示的行会改变该函数返回的值，就好像 name 参数不小心被移除了一样。
```
func Hello(name string) (string, error) {
	if name == "" {
		return name, errors.New("empty name")
	}
	// message := fmt.Sprintf("Hello, %v. Welcome!", name)
	// message := fmt.Sprintf(randomFormat(), name)
	message := fmt.Sprint(randomFormat())
	return message, nil
}
```
在 greetings 目录的命令行中，运行 go test 以执行测试。这次运行 go test ，不带 -v 标志。输出将仅包含失败的测试的结果，当你有很多测试时，这可能会很有用。 TestHelloName 测试应该会失败—— TestHelloEmpty 仍然通过。
![go test error example](images/go-test-error-example.png)

#### 编译并安装应用程序
前面我们已经开发好程序代码并且通过了测试，那么接下来就是编译和安装应用程序了。我们这节会学习几个新的命令，虽然我们经常使用go run 命令，但它不会生成二进制可执行文件。

go build 命令会编译这些包及其依赖项，但不会安装其结果。go install 命令会编译并安装这些包。

我们可以先在introduction目录下面执行`go build`命令。这里我们会看到它会生成一个introduction.exe可执行的二进制文件。如下图所示：
![go exe tailname](images/go-exe-tailname.png) 
注意，要想看到效果需要在终端执行命令，因为我们写的代码就是在终端打印输出多个问候语言。图中没有显示出人名是因为上一节没有将测试测试失败校验的代码换回去，仅展示效果，不用理会细枝末节。
![terminal greetings exe](images/terminal-greetings.png)
你已经将应用程序编译成了可执行文件，以便可以运行它。但要在当前运行它，你的提示词要么必须位于该可执行文件的目录中，要么需要指定该可执行文件的路径。

接下来，你将安装可执行文件，这样你就可以在无需指定路径的情况下运行它。

发现 Go 安装路径，在该路径中， go 命令将安装当前包。你可以运行 go list 命令来发现安装路径，如下例所示：
```
go list -f '{{.Target}}'
```
我本地电脑的路径是如下所示（你要具体情况，具体分析）：
![module path](images/module-path.png)

这里如果你想要让这个二进制文件在任何目录都能执行的话，就需要将它添加到Path中，也就是电脑的环境路径中，这样你能够在任何目录位置识别到这个程序并且执行，就类似于我们安装编程语言对应的环境变量并查看对应编程语言版本的时候会用到的思路。执行完`go install` 命令之后，你能看到工作区的introduction.exe文件不见了，它被下载到我刚才设置的D盘的路径下面了，上面那张图的位置，如下所示：
![go exe install](images/go-exe-install.png)
只要你在本地电脑添加好这个文件的路径，之后你在任何终端目录下面执行命令都可以看到同样的效果。



