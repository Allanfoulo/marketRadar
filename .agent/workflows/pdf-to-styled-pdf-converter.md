---
description: Workflow to extract information from a PDF and generate a styled PDF with images and corporate branding.
---

# PDF to Styled PDF Converter

This workflow leverages Gemini's multimodal capabilities, combining the expertise of a **Document Generator** and an **Image Prompt Engineer** to read an existing PDF, extract its content, and generate a new, professionally styled PDF with product images and brand colors.

## Prerequisites
- Original PDF file (e.g., `serum_sculpt_metabolic_tea_protocol_.pdf`).
- Corporate brand colors (Primary: Sage Green `#84967D` / `#7B8E78`, Secondary: Cream `#F0F0E8`).

## Step 1: Extract Information from the Source PDF
Use the environment's file reading capabilities to extract the content from the original PDF.
1. Read the provided source PDF (`serum_sculpt_metabolic_tea_protocol_.pdf`).
2. Synthesize the text into a structured format (e.g., Markdown or JSON), preserving all headings, paragraphs, recipes, and key data points.

## Step 2: Generate Image Prompts & Create Images
Act as an **Image Prompt Engineer** to create photographic or illustrative assets for the new PDF.
1. Analyze the extracted text to identify where product images, ingredients, or lifestyle photos would enhance the document.
2. Formulate precise Image Generation Prompts. Example:
   *`Commercial advertising quality product shot of Serum & Sculpt metabolic tea, sage green and cream background, soft overhead studio lighting, 8k resolution, editorial quality`*
3. Use the `generate_image` tool to create these images and save them locally.

## Step 3: Generate the Styled PDF Programmatically
Act as a **Document Generator** to compile the extracted text and generated images into a new PDF.
1. Choose a programmatic PDF generation approach (e.g., generating HTML/CSS and using `puppeteer` to print to PDF, or using Python's `reportlab`/`weasyprint`).
2. Write the generation script strictly adhering to the corporate brand colors:
   - **Primary Accent / Headers**: Sage Green (`#84967D`)
   - **Background Elements**: Cream (`#F0F0E8`) or White
   - **Body Text**: Dark Gray/Charcoal (`#333333`) for readability
3. Ensure the CSS/Styles use modern, clean typography (e.g., standard sans-serif or serif fonts depending on the brand vibe) and embed the generated images contextually.
4. Execute the script via the `run_command` tool to output the final `.pdf` file.

## Step 4: Verification
1. Verify the generated PDF was created successfully.
2. Ensure the layout is professional, the images are properly embedded, and the color palette perfectly matches the `serum_sculpt_logo.png`.
