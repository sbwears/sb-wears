import React from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  Autoformat,
  BlockQuote,
  Bold,
  ClassicEditor,
  Essentials,
  Heading,
  Image,
  ImageCaption,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Indent,
  Italic,
  Link,
  List,
  MediaEmbed,
  Paragraph,
  PasteFromOffice,
  PictureEditing,
  Table,
  TableToolbar,
  TextTransformation,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";

const DEFAULT_TOOLBAR = [
  "undo", "redo", "|", "heading", "|", "bold", "italic", "|",
  "link", "insertTable", "blockQuote", "mediaEmbed", "|",
  "bulletedList", "numberedList", "outdent", "indent",
];

const PLUGINS = [
  Autoformat, BlockQuote, Bold, Essentials, Heading, Image, ImageCaption,
  ImageStyle, ImageToolbar, ImageUpload, Indent, Italic, Link, List,
  MediaEmbed, Paragraph, PasteFromOffice, PictureEditing, Table, TableToolbar,
  TextTransformation,
];

const ClassicTextEditor = ({ data, onChange, toolbar = DEFAULT_TOOLBAR }) => (
  <CKEditor
    editor={ClassicEditor}
    data={data}
    onChange={(event, editor) => onChange(editor.getData())}
    config={{
      licenseKey: "GPL",
      plugins: PLUGINS,
      toolbar,
      image: {
        toolbar: [
          "imageStyle:inline", "imageStyle:block", "imageStyle:side", "|",
          "toggleImageCaption", "imageTextAlternative",
        ],
      },
      table: { contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"] },
    }}
  />
);

export default ClassicTextEditor;
