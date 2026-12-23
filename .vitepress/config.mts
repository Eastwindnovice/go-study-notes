import { defineConfig } from 'vitepress'

const siteDescription = 'Go 学习笔记 从零开始的 Go 语言学习之旅，涵盖基础语法、并发编程、网络编程、Web 开发等内容，帮助你快速掌握 Go 语言的核心知识和实战技能。'
const repoUrl = 'https://github.com/Eastwindnovice/go-study-notes'

export default defineConfig({
    lang: 'zh-CN',
    title: 'Go Study Notes',
    description: siteDescription,
    base: process.env.VITEPRESS_BASE || '/',
    lastUpdated: true,

    themeConfig: {
        sidebar: [
            {
                text: 'Go Study Notes',
                items: [
                    { text: '项目首页', link: '/' },
                    { text: '第一章：Go语言入门', link: 'content/introduction' },
                    { text: '第二章：变量和常量', link: 'content/variables-constants' },
                    { text: '第三章：数据类型', link: 'content/data-types' },
                    { text: '第四章：命令和文档', link: 'content/commands-docs' },
                    { text: '第五章：数组', link: 'content/arrays' },
                    { text: '第六章：切片', link: 'content/slices' },
                    { text: '第七章: 字符串', link: 'content/strings' },
                    { text: '第八章：映射', link: 'content/maps' },
                    { text: '第九章：结构体', link: 'content/structs' },
                    { text: '第十章：条件', link: 'content/conditionals' },
                    { text: '第十一章：循环', link: 'content/loops' },
                    { text: '第十二章：函数', link: 'content/functions' },
                    { text: '第十三章：指针', link: 'content/pointers' },
                    { text: '第十四章：方法vs函数', link: 'content/methods-vs-functions' },
                    { text: '第十五章：指针接收器', link: 'content/pointer-receivers' },
                    { text: '第十六章：值接收器', link: 'content/value-receivers' },
                    { text: '第十七章：接口', link: 'content/interfaces' },
                    { text: '第十八章：泛型', link: 'content/generics' }
                ]
            }
        ],
        socialLinks: [
            { icon: 'github', link: repoUrl }
        ],
        outline: {
            label: '本页目录',
            level: [2, 4]
        },
        docFooter: {
            prev: '上一章',
            next: '下一章'
        },
        lastUpdated: {
            text: '最后更新',
            formatOptions: {
                dateStyle: 'medium',
                timeStyle: 'short'
            }
        },
        search: {
            provider: 'local'
        }
    }
})

