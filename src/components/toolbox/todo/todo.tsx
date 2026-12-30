import {
  Modal,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from '@/components/modal';
import { Form } from './form';
import { Todos } from './todos';

interface TodoProps {
  onClose: () => void;
  show: boolean;
}

export function Todo({ onClose, show }: TodoProps) {
  return (
    <Modal show={show} onClose={onClose}>
      <ModalHeader>
        <div>
          <ModalTitle>待办清单</ModalTitle>
          <ModalDescription>简单记录你的待办事项。</ModalDescription>
        </div>
      </ModalHeader>

      <Form />
      <Todos />
    </Modal>
  );
}
