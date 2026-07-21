/**
 * @see https://commitlint.js.org/
 */
module.exports = {
  extends: ['@commitlint/config-conventional'],

  // 自定义提交类型
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat', // ✨ 新特性、新功能
        'fix', // 🐛 修复Bug
        'docs', // 📝 文档修改
        'style', // 💄 代码格式修改（非 CSS）
        'refactor', // ♻️ 代码重构
        'perf', // ⚡ 性能优化
        'test', // ✅ 测试修改
        'chore', // 🔧 其他修改（构建流程、依赖、工具）
        'revert', // ⏪ 回滚提交
        'build', // 📦️ 构建或依赖相关修改
        'ci', // 🤖 CI/CD 修改
      ],
    ],

    // 其他校验规则
    'type-case': [0],
    'type-empty': [0],
    'scope-empty': [0],
    'scope-case': [0],
    'subject-full-stop': [0, 'never'],
    'subject-case': [0, 'never'],
    'header-max-length': [0, 'always', 100],
  },

  // 可选：为 commitizen/cz-git 等工具提供 emoji 提示（如果你用 cz-git）
  prompt: {
    messages: {
      type: '请选择提交类型:',
      subject: '简要说明本次提交:\n',
    },
    types: [
      { value: 'feat', name: '✨ feat:     新功能' },
      { value: 'fix', name: '🐛 fix:      修复Bug' },
      { value: 'docs', name: '📝 docs:     文档修改' },
      { value: 'style', name: '💄 style:    代码格式修改（非CSS）' },
      { value: 'refactor', name: '♻️ refactor: 代码重构' },
      { value: 'perf', name: '⚡ perf:     性能优化' },
      { value: 'test', name: '✅ test:     测试修改' },
      { value: 'chore', name: '🔧 chore:    构建/脚手架/依赖' },
      { value: 'revert', name: '⏪ revert:   回滚提交' },
      { value: 'build', name: '📦️ build:    构建/打包相关' },
      { value: 'ci', name: '🤖 ci:        CI/CD 自动化配置' },
    ],
  },
}
