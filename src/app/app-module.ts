import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Shell } from './components/shell/shell';
import { Toolbar } from './components/toolbar/toolbar';
import { Sidebar } from './components/sidebar/sidebar';
import { YamlPreview } from './components/yaml-preview/yaml-preview';
import { ValidationPanel } from './components/validation-panel/validation-panel';
import { LevelEditor } from './components/level-editor/level-editor';
import { SectionEditor } from './components/section-editor/section-editor';
import { LessonEditor } from './components/lesson-editor/lesson-editor';
import { ActivityEditor } from './components/activity-editor/activity-editor';
import { DictPicker } from './components/dict-picker/dict-picker';
import { AssetPicker } from './components/asset-picker/asset-picker';

@NgModule({
  declarations: [
    App, Shell, Toolbar, Sidebar, YamlPreview, ValidationPanel,
    LevelEditor, SectionEditor, LessonEditor, ActivityEditor,
    DictPicker, AssetPicker,
  ],
  imports: [BrowserModule, FormsModule, AppRoutingModule],
  providers: [provideBrowserGlobalErrorListeners()],
  bootstrap: [App],
})
export class AppModule {}
