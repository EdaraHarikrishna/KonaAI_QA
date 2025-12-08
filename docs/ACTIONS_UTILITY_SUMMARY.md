# ✅ Actions Utility & BasePage Factory - Complete!

## Overview
All Playwright actions are now centralized in `Actions` utility, and BasePage provides a factory method for page creation.

## 🎯 Actions Utility

### Location
`tests/utils/actions.util.ts`

### Categories of Actions

#### 1. **Navigation Actions**
- `navigateTo(url)` - Navigate to URL
- `reload()` - Reload page
- `goBack()` - Browser back
- `goForward()` - Browser forward

#### 2. **Click Actions**
- `click()` - Standard click
- `doubleClick()` - Double click
- `rightClick()` - Right click/context menu
- `clickAndHold()` - Click and hold

#### 3. **Input Actions**
- `fill()` - Clear and fill input
- `type()` - Type with delay
- `clear()` - Clear input
- `pressKey()` - Press single key
- `pressKeys()` - Press key combination

#### 4. **Dropdown/Select Actions**
- `selectByValue()` - Select by value attribute
- `selectByLabel()` - Select by visible text
- `selectByIndex()` - Select by index

#### 5. **Checkbox/Radio Actions**
- `check()` - Check checkbox
- `uncheck()` - Uncheck checkbox
- `toggleCheckbox()` - Toggle state

#### 6. **Hover/Mouse Actions**
- `hover()` - Hover over element
- `dragAndDrop()` - Drag and drop

#### 7. **Wait Actions**
- `waitForVisible()` - Wait for element visible
- `waitForHidden()` - Wait for element hidden
- `waitForEnabled()` - Wait for element enabled
- `waitForText()` - Wait for specific text
- `wait()` - Wait for duration

#### 8. **Get/Retrieve Actions**
- `getText()` - Get inner text
- `getValue()` - Get input value
- `getAttribute()` - Get attribute value
- `getCount()` - Get element count

#### 9. **Verification Actions**
- `isVisible()` - Check if visible
- `isEnabled()` - Check if enabled
- `isChecked()` - Check if checked

#### 10. **File Upload Actions**
- `uploadFile()` - Upload single file
- `uploadMultipleFiles()` - Upload multiple files

#### 11. **Scroll Actions**
- `scrollToElement()` - Scroll to element
- `scrollToTop()` - Scroll to top
- `scrollToBottom()` - Scroll to bottom

#### 12. **Alert/Dialog Actions**
- `acceptAlert()` - Accept alert
- `dismissAlert()` - Dismiss alert
- `getAlertText()` - Get alert message

#### 13. **Screenshot Actions**
- `takeScreenshot()` - Full page screenshot
- `takeElementScreenshot()` - Element screenshot

## 🏗️ BasePage Factory Method

### Old Way (Direct Constructor)
```typescript
const projectPage = new ProjectCreatePage(page);
```

### New Way (Factory Method)
```typescript
const projectPage = ProjectCreatePage.createPage(page);
```

### Benefits
✅ Consistent page creation
✅ Centralized initialization
✅ Type-safe
✅ Easier to extend

## 📝 Usage Examples

### In Page Objects
```typescript
export class ProjectCreatePage extends BasePage {
  constructor(page: Page) {
    super(page);
    this.locators = YamlUtil.loadLocatorFile('projectManagement/projectCreate.yml');
  }

  async fillProjectName(name: string) {
    // Uses Actions utility internally
    await this.fill(this.locators.fields.projectName, name, 'Project Name');
  }

  async selectCountry(country: string) {
    // Uses Actions utility internally
    await this.selectByLabel(this.locators.dropdowns.country, country, 'Country');
  }
}
```

### In Tests
```typescript
// Create page using factory method
const projectPage = ProjectCreatePage.createPage(page);

// Or traditional way still works
const projectPage = new ProjectCreatePage(page);
```

### Direct Actions Usage
```typescript
// All actions available in BasePage
await projectPage.click(locator, 'Button');
await projectPage.fill(locator, 'value', 'Field');
await projectPage.selectByLabel(locator, 'Option', 'Dropdown');
await projectPage.check(locator, 'Checkbox');
await projectPage.hover(locator, 'Element');
await projectPage.scrollToElement(locator, 'Element');
await projectPage.uploadFile(locator, 'path/to/file', 'Upload');
await projectPage.takeScreenshot('screenshot.png');
```

## 🔄 All Available Actions in BasePage

### Navigation
- `navigateTo(url)`
- `reload()`
- `goBack()`
- `goForward()`

### Click
- `click(locator, description)`
- `doubleClick(locator, description)`
- `rightClick(locator, description)`

### Input
- `fill(locator, value, description)`
- `type(locator, text, description, delay?)`
- `clear(locator, description)`
- `pressKey(key, description?)`

### Dropdown
- `selectByValue(locator, value, description)`
- `selectByLabel(locator, label, description)`
- `selectByIndex(locator, index, description)`

### Checkbox/Radio
- `check(locator, description)`
- `uncheck(locator, description)`
- `toggleCheckbox(locator, description)`

### Hover/Mouse
- `hover(locator, description)`
- `dragAndDrop(source, target, description)`

### Wait
- `waitForVisible(locator, description?, timeout?)`
- `waitForHidden(locator, description?, timeout?)`
- `waitForEnabled(locator, description?, timeout?)`
- `wait(duration)`

### Get/Retrieve
- `getText(locator, description?): Promise<string>`
- `getValue(locator, description?): Promise<string>`
- `getAttribute(locator, attribute, description?): Promise<string | null>`
- `getCount(locator, description?): Promise<number>`

### Verification
- `isVisible(locator, description?): Promise<boolean>`
- `isEnabled(locator, description?): Promise<boolean>`
- `isChecked(locator, description?): Promise<boolean>`

### File Upload
- `uploadFile(locator, filePath, description)`
- `uploadMultipleFiles(locator, filePaths[], description)`

### Scroll
- `scrollToElement(locator, description)`
- `scrollToTop()`
- `scrollToBottom()`

### Screenshot
- `takeScreenshot(fileName)`
- `takeElementScreenshot(locator, fileName)`

## 🎯 Key Features

### Automatic Waits
All actions include automatic waits:
- Click → 1000ms (interaction)
- Fill → 1500ms (validation)
- Select → 1000ms (interaction)

### Logging
All actions are automatically logged:
```
[INFO]: Clicking: Submit Button
[INFO]: Successfully clicked: Submit Button
[INFO]: Filling Email Field with: "user@example.com"
[INFO]: Successfully filled: Email Field
```

### Self-Healing
Click and Fill actions include self-healing:
- Automatically tries alternative selectors on failure
- Logs healing attempts
- Falls back to original error if healing fails

## 📁 Files Updated

1. ✅ `tests/utils/actions.util.ts` - New comprehensive actions utility
2. ✅ `tests/core/BasePage.ts` - Updated to use Actions utility
3. ✅ Added factory method `createPage()`
4. ✅ All actions delegated to Actions utility

## Summary

🎯 **50+ Actions Available**
📦 **Centralized in Actions Utility**
🏗️ **Factory Method for Page Creation**
⏱️ **Automatic Waits Built-in**
📝 **Comprehensive Logging**
🔧 **Self-Healing Support**

**All web automation actions are now centralized and reusable!** 🚀
