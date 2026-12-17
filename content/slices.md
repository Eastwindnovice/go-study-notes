# 切片
动态数组是基于数组实现的，属于引用类型，包含长度和容量属性。可通过 make() 函数或切片字面量创建，支持追加、复制操作，比普通数组更灵活，是 Go 语言中最常用的序列类型。

使用make创建一个切片。可以使用内置的 make 函数来创建切片；这就是动态大小数组的创建方式。make 函数会分配一个已清零的数组，并返回一个指向该数组的切片：`a := make([]int, 5)  // len(a)=5` 要指定容量，向 make 传递第三个参数：
```
b := make([]int, 0, 5) // len(b)=0, cap(b)=5

b = b[:cap(b)] // len(b)=5, cap(b)=5
b = b[1:]      // len(b)=4, cap(b)=4
```
这里我们来简单剖析一下，首先：长度 len：现在有多少个元素可以直接访问。容量 cap：从切片起点开始，底层数组最多能容纳多少个元素，不用重新分配就可以扩展到多大。拿这两种写法来看：
```
a := make([]int, 5)
b := make([]int, 0, 5)

fmt.Println(a, len(a), cap(a)) // [0 0 0 0 0] 5 5
fmt.Println(b, len(b), cap(b)) // [] 0 5
```
可以这样理解：
```
a：已经有 5 个元素，值都是 0
   [0, 0, 0, 0, 0]
    └── 长度 5 ──┘
    └── 容量 5 ──┘

b：现在没有元素，但预留了 5 个位置
   [_, _, _, _, _]
    长度 0
    └── 容量 5 ──┘
```
上面的 _ 表示不能通过当前切片直接访问的位置，不是说底层内存没有值。底层数组也会初始化为 0，只是这些位置暂时不属于 b 的长度范围。那么为什么要区分长度和容量呢？**取决于你是想马上拥有 5 个元素，还是想先创建一个空切片，之后再往里面加。** 
如果你一开始就需要 5 个元素，可以这样写：
```
a := make([]int, 5)

a[0] = 10 // 可以，a 已经有第 0 个元素
fmt.Println(a) // [10 0 0 0 0]
```
这里没写容量，Go 就规定容量默认等于长度，也就是 5。你不需要猜，这是 make 的规则。如果你想从空切片开始，一个个添加元素，但预计最终大概需要 5 个位置，就可以这样写：
```
b := make([]int, 0, 5)

b = append(b, 10)
b = append(b, 20)

fmt.Println(b) // [10 20]
```

这里预留容量是为了给后续添加元素做准备；在容量够用时，append 可以复用已有的底层数组。**但注意，光有容量不能直接按下标赋值：** 
```
b := make([]int, 0, 5)

b[0] = 10 // 运行时报错：长度为 0，没有下标 0
```

最后看一个容易搞混的区别：
```
a := make([]int, 5)
a = append(a, 10)
fmt.Println(a) // [0 0 0 0 0 10]

b := make([]int, 0, 5)
b = append(b, 10)
fmt.Println(b) // [10]
```
因为 append 是加到现有元素的后面。a 原本已经有 5 个零，所以新元素排在第 6 个；b 原本是空的，所以添加后只有一个元素。

## 容量和增长
切片容量决定了追加操作时何时会发生内存重分配。对于容量较小的切片，Go 通常会将其容量翻倍。在对性能要求严苛的代码中，可通过 make([]T, length, capacity) 进行预分配，以优化内存使用并减少内存分配次数。

## make()
用于创建并初始化slices、maps和channels。与 new() 不同，它返回的是可直接使用的值。示例：slices用法为 make([]int, 5, 10)，map用法为 make(map[string]int)，channel用法为 make(chan int)。它是初始化引用类型的必备函数。

> Channel是什么？Channel 是 Go 中用于在 goroutine 之间传递数据、协调执行的通信机制。​
> goroutine是什么？goroutine 是 Go 中执行并发任务的轻量级单元，用 go 关键字就能启动。

下面来了解这两个概念详细了解：

### goroutine（协程）
普通函数调用会等函数执行完再继续；在调用前加上 go，函数就会在一个新的 goroutine 中运行，调用方可以继续执行后面的代码。
```
sayHello()    // 普通调用：等函数结束
go sayHello() // 启动 goroutine：调用方继续执行
```

一个完整的示例如下：
```
package main

import (
    "fmt"
    "sync"
)

func main() {
    var wg sync.WaitGroup

    wg.Add(1) // 记录有一个任务需要等待
    go func() {
        defer wg.Done() // 任务结束时通知 WaitGroup
        fmt.Println("你好，我在 goroutine 中运行")
    }()

    fmt.Println("主 goroutine 继续执行")

    wg.Wait() // 等待启动的 goroutine 结束
    fmt.Println("所有任务已完成")
}
```
程序启动时，main 函数本身就在一个 goroutine 中运行。上面的代码又启动了一个新的 goroutine，因此两个任务可以并发推进。
前两条输出的顺序不一定：新 goroutine 可能先执行，主 goroutine 也可能先执行。**wg.Wait() 的作用是确保新 goroutine 完成后，程序才继续退出。** 如果没有等待，main 函数返回时，程序会直接退出，不会等待其他 goroutine。

#### goroutine和线程有什么区别？
goroutine 不是操作系统线程。它由 Go 运行时管理，Go 运行时会将多个 goroutine 调度到操作系统线程上执行。

goroutine 的初始栈通常较小，并且可以按需增长，因此创建和管理的开销通常比直接使用操作系统线程低。不过，它并不是免费的：创建过多 goroutine，尤其是让它们长期阻塞，仍然会消耗内存和其他资源。

还要区分并发和并行：并发是多个任务在同一时间段内交替推进；并行是多个任务在同一时刻同时执行。goroutine 可以实现并发，也可能在多核处理器上并行运行，但启动多个 goroutine 不代表它们一定同时执行。

#### goroutine 和 channel 的关系
goroutine 负责执行任务，例如请求接口、处理文件。
channel 负责在 goroutine 之间传递数据或发送通知。
sync.WaitGroup 可以用来等待一组 goroutine 完成。
例如，启动一个 goroutine 计算结果，再通过 channel 将结果交给主 goroutine：
```
ch := make(chan int)

go func() {
    result := 6 * 7
    ch <- result // 发送结果
}()

result := <-ch // 等待并接收结果
fmt.Println(result)
```
这里主 goroutine 在 <-ch 处等待，直到收到结果，因此这个例子不需要额外使用 WaitGroup。

#### 适合用的场景
goroutine 常用于同时处理多个独立任务，例如并发请求多个服务、处理多个连接、执行后台任务，或者让多个 worker 从任务队列中取数据处理。

需要注意：启动 goroutine 不会自动解决数据竞争。如果多个 goroutine 同时读写同一份数据，仍需要通过 channel、互斥锁等方式协调；也要给长期运行的 goroutine 设计退出条件，避免它们一直阻塞而无法结束。

### channel
Channel 是 Go 中用于在 goroutine 之间传递数据、协调执行的通信机制。
你可以把 channel 理解成一条有类型的数据通道：一个 goroutine 发送值，另一个 goroutine 接收值。它不仅传递数据，也能让多个 goroutine 在适当的时候等待彼此。

```
ch := make(chan int) // 创建一个传递 int 的 channel

go func() {
    ch <- 42 // 发送
}()

value := <-ch // 接收
fmt.Println(value)
```

这里的主 goroutine 会等待，直到接收到另一个 goroutine 发送的值。

#### channel作用
**在 goroutine 之间传递数据。** 不同 goroutine 可以通过 channel 交换任务、计算结果或事件，而不必直接操作同一份变量。
```
results := make(chan string)

go func() {
    results <- "任务完成"
}()

fmt.Println(<-results)
```
发送到 channel 的是值的副本，但如果值包含指针，或者是 slice、map 等类型，底层数据仍可能被共享。使用 channel 不意味着可以忽略共享数据的并发安全。​

**同步执行顺序。** Channel 的发送和接收在某些情况下会阻塞，因此也可以用于等待某个操作完成。
```
done := make(chan struct{})

go func() {
    fmt.Println("执行任务")
    close(done) // 通知任务完成
}()

<-done // 等待 done 被关闭
fmt.Println("继续执行")
```

struct{} 是一个空结构体。这里不需要传递具体数据，channel 只承担通知作用。

**协调多个并发任务。** 多个 goroutine 可以从同一个 channel 接收任务，形成工作池；也可以分别向 channel 发送结果，由一个 goroutine 统一处理。

Go 常用一句话表达这种思路：不要通过共享内存来通信，而要通过通信来共享内存。
这不是说所有问题都必须用 channel：保护共享计数器或缓存时，sync.Mutex 等同步工具也可能更简单。

#### 无缓冲与有缓冲 channel
创建 channel 时，可以选择是否设置缓冲容量。
无缓冲 channel。`ch := make(chan int)` 。
无缓冲 channel 没有存放待接收值的缓冲区。发送和接收需要彼此配合：如果另一方还没准备好，当前操作就会等待。
```
ch := make(chan string)

go func() {
    ch <- "hello" // 等待接收方接收
}()

message := <-ch // 等待发送方发送
fmt.Println(message)
```
它适合需要发送方和接收方直接同步的场景。

有缓冲 channel。`ch := make(chan int, 2) // 容量为 2 ` 。缓冲区未满时，发送可以先把值放进去；缓冲区有数据时，接收可以直接取出。
```
ch := make(chan int, 2)

ch <- 10
ch <- 20

fmt.Println(<-ch) // 10
fmt.Println(<-ch) // 20
```
当缓冲区已满时，继续发送会阻塞；当缓冲区为空时，接收会阻塞。缓冲可以吸收短时间内的生产和消费速度差异，但如果消费者长期跟不上，发送方最终仍然会等待。

#### 关闭 channel
发送方可以使用 close 表示：以后不会再有新的值发送到这个 channel。
```
ch := make(chan int, 2)
ch <- 1
ch <- 2
close(ch)

for value := range ch {
    fmt.Println(value)
}
```
range 会持续接收，直到 channel 已关闭且缓冲区中的数据也被取完，然后退出。
也可以用两个返回值判断 channel 是否关闭：
```
value, ok := <-ch
if !ok {
    fmt.Println("channel 已关闭，且没有剩余数据")
} else {
    fmt.Println(value)
}
```
需要注意：
* 向已关闭的 channel 发送数据会 panic；重复关闭也会 panic。
* 关闭后的 channel 仍可接收：先取出剩余缓冲数据，之后接收到的是该类型的零值，ok 为 false。
* 一般由发送方，或负责协调所有发送方的 goroutine 关闭 channel。接收方通常不应随意关闭它。
* 并非所有 channel 都必须关闭。只有接收方需要知道“不会再有数据”等场景，才需要关闭。

#### 常见使用场景
任务队列和工作池。多个 worker 从同一个 channel 取任务，可以控制并发处理任务的 goroutine 数量。
```
package main

import (
    "fmt"
    "sync"
)

func worker(id int, jobs <-chan int, wg *sync.WaitGroup) {
    defer wg.Done()

    for job := range jobs {
        fmt.Printf("worker %d 处理任务 %d\n", id, job)
    }
}

func main() {
    jobs := make(chan int, 5)
    var wg sync.WaitGroup

    // 启动 3 个 worker
    for id := 1; id <= 3; id++ {
        wg.Add(1)
        go worker(id, jobs, &wg)
    }

    // 提交任务
    for job := 1; job <= 5; job++ {
        jobs <- job
    }

    close(jobs) // 不再提交新任务
    wg.Wait()   // 等待所有 worker 结束
}
```
这里的 jobs <-chan int 表示 worker 只能从该 channel 接收数据。相应地，chan<- int 表示只能发送。
多个 worker 共享一个任务 channel 时，每个任务只会被其中一个 worker 接收，而不是广播给所有 worker。任务的具体分配和输出顺序也不保证固定。

处理多个数据源。select 可以同时等待多个 channel 操作。哪个操作先准备好，就执行对应分支。
```
select {
case result := <-results:
    fmt.Println("收到结果：", result)
case <-timeout:
    fmt.Println("等待超时")
}
```
如果多个分支同时可以执行，Go 会选择其中一个；不应依赖固定的选择顺序。

超时和取消。实际项目中，常通过 context.Context 的 Done() channel 通知 goroutine 停止等待或退出。
```
ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
defer cancel()

select {
case result := <-results:
    fmt.Println("收到结果：", result)
case <-ctx.Done():
    fmt.Println("等待结束：", ctx.Err())
}
```
这里的取消只是发出通知，不会强行终止 goroutine。执行任务的代码也需要检查 ctx.Done()，并自行清理和退出。

限制并发数量。带缓冲的 channel 可以作为简单的信号量。例如，容量设为 3，就允许最多 3 个任务同时进入受限制的区域：
```
limit := make(chan struct{}, 3)

for _, task := range tasks {
    limit <- struct{}{} // 获取一个名额

    go func(task Task) {
        defer func() {
            <-limit // 释放名额
        }()

        process(task)
    }(task)
}
```
如果还需要等待所有任务结束，应额外使用 sync.WaitGroup 等机制；上面的代码只展示如何限制并发数量。

#### 使用时容易遇到的问题

死锁或一直等待。​ 例如，在同一个 goroutine 中向无缓冲 channel 发送数据，却没有其他 goroutine 接收，发送操作就无法继续。所有 goroutine 都无法继续时，程序可能报告 deadlock。
goroutine 泄漏。​ 如果某个 goroutine 一直等待发送或接收，而另一方已退出，它可能永久阻塞。设计时要考虑退出条件、取消信号和谁负责关闭 channel。
nil channel 会一直阻塞。​ 未初始化的 channel 默认值是 nil，对它直接发送或接收都会一直等待。不过，在 select 中把某个 channel 设为 nil，有时可以用来临时禁用对应分支。
可以这样选择：传递任务、结果或通知时优先考虑 channel；只是保护一个共享变量时，互斥锁往往更直接。​


## 切片转数组
使用 `[N]T(slice)` 将切片转换为固定大小的数组（Go 1.20+）。这会复制数据。  
更早的 Go 1.17 引入了相关的转换为数组指针的写法：`(*[N]T)(slice)`，它共享底层数组。  

如果切片的元素数量少于 N 个，这两种形式都会引发 panic。当需要数组语义或固定大小保证时很有用。

## 数组转切片
可以通过 array[:] 或 array[start:end] 从数组创建切片。这个操作本身不会复制元素，切片与数组共享底层存储，因此通过切片修改元素会影响原数组。切片还包含长度和容量信息；当使用 append 且容量不足时，Go 可能分配新的底层数组，此后切片与原数组就不一定继续共享数据。(**初始共享数据，修改会互相影响；扩容后可能不再共享。​**)

