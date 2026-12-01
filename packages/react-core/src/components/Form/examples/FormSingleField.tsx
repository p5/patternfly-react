import { Form, FormGroup, HelperText, HelperTextItem, TextInput } from '@patternfly/react-core';

export const FormSingleField = () => (
  <Form>
    <FormGroup
      label="Display name"
      helperText={
        <HelperText>
          <HelperTextItem>Enter the name that other users will see.</HelperTextItem>
        </HelperText>
      }
      renderField={(fieldProps) => <TextInput {...fieldProps} />}
    />
  </Form>
);
