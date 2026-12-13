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
                    { text: '第三章：数据类型', link: 'content/data-types' }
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

