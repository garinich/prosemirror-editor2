import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { map } from 'rxjs';
import { EditorComponent } from '../editor/editor.component';
import { EditorSettings } from '../editor/models/editor-settings.interface';

@Component({
  selector: 'app-home',
  imports: [
    EditorComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly editorSettings = signal<EditorSettings>({
    placeholder: 'Start typing...',
    autofocus: true,
    minHeight: '300px',
    height: '500px',
    enabledPlugins: ['placeholder'],
    menu: [
      ['undo', 'redo'],
      ['sourceCode'],
      ['fullscreen'],
      ['blockType', 'fontSize'],
      ['bold', 'italic', 'underline', 'strikethrough', 'superscript', 'subscript', 'textColor', 'bgColor', 'inlineCode', 'blockquote', 'clearFormatting'],
      ['alignLeft', 'alignCenter', 'alignRight', 'alignJustify'],
      ['increaseIndent', 'decreaseIndent'],
      ['bulletList', 'orderedList'],
      ['link', 'image'],
      ['pageBreak', 'addressBlock', 'horizontalRule'],
    ],
    placeholders: [
      "[Current User Address]",
      "[Current User First Name]",
      "[Current User Last Name]",
      "[Current User Email]",
      "[Current User Active]",
      "[Current User Full Name]",
      "[Current User Street]",
      "[Current User City]",
      "[Current User Zip]",
      "[Current User Street2]",
      "[Current User Phone1]",
      "[Current User Phone2]",
      "[Current User Fax]",
      "[Current User County]",
      "[Current User State]",
      "[Current User Phone Extension]",
      "[Current User Job Title]",
      "[Current User Signature]",
      "[Customer Service Signature]",
      "[Current Date]",
      "[LOGO]",
      "[Application Link]",
      "[Portal Link]",
      "[Past Due Tasks Count]",
      "[Today Due Tasks Count]",
      "[Tomorrow Due Tasks Count]",
      "[User Address]",
      "[User First Name]",
      "[User Last Name]",
      "[User Email]",
      "[User Active]",
      "[User Full Name]",
      "[User Street]",
      "[User City]",
      "[User Zip]",
      "[User Street2]",
      "[User Phone1]",
      "[User Phone2]",
      "[User Fax]",
      "[User County]",
      "[User State]",
      "[User Job Title]",
      "[Current Date Plus Days Func]"
    ]
  });

  protected readonly editorControl = new FormControl<string>('<p><span style="font-size: 14pt;">asd as</span> <span style="color: rgb(255, 105, 180);">asdfa</span><strong><span style="color: rgb(255, 105, 180);">sdf asdf</span> </strong><a href="https://www.reddit.com" title="test" target="_blank"><strong>asdf</strong></a><strong> as<span style="background-color: rgb(0, 128, 0);">df asd</span></strong><span style="background-color: rgb(0, 128, 0);">fas dfa</span>sd</p><p class="mce-address" title="Address">Address Block <span contenteditable="true" data-variable="true">[Email Address]</span></p><h2>Exploring the Great Outdoors <span contenteditable="true" data-variable="true">[First Name]</span></h2><p class="mce-pagebreak" title="Page Break">&nbsp;</p><p style="text-align: right;">The natural world offers a breathtaking array of <span style="color: rgb(165, 42, 42);">landscapes</span>, from <span style="background-color: rgb(220, 219, 255);">towering</span> snow-capped mountains to serene, crystal-clear lakes. <strong>Spending time in nature </strong><em><strong>allows</strong></em> individuals to <a href="https://www.reddit.com" title="Reddit" target="_blank">disconnect</a> from the frantic pace of modern <em>life and find</em> a sense of peace.</p><p style="text-align: center;"><img src="https://thumbs.filmix.my/posters/5537/thumbs/w220/sekretnye-bazy-nacistov-2019_139123.jpg" width="209" height="297" style="border-width: 1px; border-style: solid;">Whether it is a quiet <span style="background-color: rgb(255, 255, 0);">walk through a </span><strong><span style="background-color: rgb(255, 255, 0);">sun-dappled </span><span style="color: rgb(139, 0, 255);"><span style="background-color: rgb(255, 255, 0);">forest</span></span></strong><span style="color: rgb(139, 0, 255);"><span style="background-color: rgb(255, 255, 0);"> or a challenging hike</span> up a rugg</span>ed trail, the outdoors provides a unique opportunity to appreciate the beauty and complexity of the environment around us.</p><p style="text-align: justify;">Engaging in outdoor activities also provides numerous health benefits, both physical and mental. Regular exercise in fresh air can improve cardiovascular health and boost energy levels. Furthermore, being surrounded by greenery has been shown to reduce stress and enhance overall well-being. By making time for nature, we not only strengthen our bodies but also nurture our minds, creating a [Company Name] and more balanced lifestyle. Engaging in outdoor activities also provides numerous health benefits, both physical and mental. Regular exercise in fresh air can improve cardiovascular health and boost energy levels. Furthermore, being surrounded by greenery has been shown to reduce stress and enhance overall well-being. By making time for nature, we not only strengthen our bodies but also nurture our minds, creating a healthier and more balanced lifestyle.</p><p>Engaging in outdoor activities also provides numerous health benefits, both physical and mental. Regular exercise in fresh air can improve cardiovascular health and boost energy levels. Furthermore, being surrounded by greenery has been shown to reduce stress and enhance overall well-being. By making time for nature, we not only strengthen our bodies but also nurture our minds, creating a healthier and more balanced lifestyle.</p>');

  protected readonly htmlSource = toSignal(this.editorControl.valueChanges, {
    initialValue: '',
  });

  protected readonly htmlResult = toSignal(
    this.editorControl.valueChanges.pipe(
      map((v): SafeHtml => this.sanitizer.bypassSecurityTrustHtml(v ?? '')),
    ),
    { initialValue: this.sanitizer.bypassSecurityTrustHtml('') },
  );
}
