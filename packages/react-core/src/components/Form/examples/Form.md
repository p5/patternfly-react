---
id: Form
section: components
subsection: forms
cssPrefix: pf-v6-c-form
propComponents:
  [
    'ActionGroup',
    'ActionList',
    'ActionListGroup',
    'ActionListItem',
    'Form',
    'FormGroup',
    'FormGroupLabelHelp',
    'FormSection',
    'FormHelperText',
    'FormFieldGroup',
    'FormFieldGroupExpandable',
    'FormFieldGroupHeader',
    'FormFieldGroupHeaderTitleTextObject',
    'FormContextProps',
    'FormContextProviderProps',
    'Button',
    'Popover'
  ]
---

import { useRef, useEffect, useState } from 'react';
import RhUiErrorFillIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-error-fill-icon';
import RhUiQuestionMarkCircleIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-question-mark-circle-icon';
import RhUiTrashFillIcon from '@patternfly/react-icons/dist/esm/icons/rh-ui-trash-fill-icon';
import styles from '@patternfly/react-styles/css/components/Form/form';

## Examples

If you pass `HelperText` as a child of `FormGroup`, wrap it in `FormHelperText` to add spacing. Set `aria-describedby` on the field to reference the helper text ID.

### Basic

```ts file="./FormBasic.tsx"

```

### Single field with helper text

Pass the props from `renderField` to the field. `FormGroup` connects the label to the field and adds `aria-describedby` if you supply `helperText`. Pass `validated` to the field to indicate an error. For a group with multiple fields, continue to use children and set each association explicitly.

```ts file="./FormSingleField.tsx"

```

### Horizontal

```ts file="./FormHorizontal.tsx"

```

### Limit width

```ts file="./FormLimitWidth.tsx"

```

### Invalid

```ts file="./FormInvalid.tsx"

```

### Invalid with form alert

```ts file="./FormInvalidWithFormAlert.tsx"

```

### Validated

```ts file="./FormValidated.tsx"

```

### Horizontal stacked no padding top

```ts file="./FormHorizontalStacked.tsx"

```

### Horizontal stacked helper text on top

```ts file="./FormHorizontalHelper.tsx"

```

### Form group with additional label info

```ts file="./FormGroupLabelInfo.tsx"

```

### Form Sections

```ts file="./FormSections.tsx"

```

### Grid form

```ts file="./FormGrid.tsx"

```

### Field Groups

```ts file="./FormFieldGroups.tsx"

```

### Form state

```ts file="./FormState.tsx"

```
