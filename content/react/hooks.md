---
title: useEffect 的依赖数组
date: '2026-12-14'
summary: 依赖数组决定副作用什么时候重跑，也决定你会不会踩到闭包陷阱。
tags: [react, hooks]
order: 1
---

## 依赖数组在做什么

`useEffect` 只在「依赖变了」之后重新执行。空数组表示只跑一次，不写数组表示每次渲染都跑。

```js
useEffect(() => {
  const id = setInterval(tick, 1000)
  return () => clearInterval(id)
}, [])
```

## 常见坑

- **漏掉依赖**：闭包里读到的是旧值。`eslint-plugin-react-hooks` 会提醒你。
- **依赖是一个新对象**：每次渲染都是新引用，副作用会无限重跑。把对象拆成基本类型，或用 `useMemo`。
- **清理函数没写**：定时器、订阅、事件监听会越积越多。

## 记住一条

依赖数组不是「告诉 React 什么时候跑」，而是「声明这段副作用用到了哪些值」。用到了就写进去，React 自己决定什么时候重跑。
