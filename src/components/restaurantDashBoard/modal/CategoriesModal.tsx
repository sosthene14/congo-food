import { useState } from 'react';
import { Modal, Form, Input } from 'antd';
import { useCategoryApi } from '../../../hooks/useCategories';
import toast from 'react-hot-toast';

const CategoryModal = () => {
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const { createCategory } = useCategoryApi();

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        form.resetFields();
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            const { name } = values;
            await createCategory({ name });
            toast.success('Catégorie créée avec succès');
            setIsModalVisible(false);
            form.resetFields();
        } catch (error) {
           
        }
    };

    

    return (
        <>
            <button 
                onClick={showModal} 
            className="  px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
                Nouvelle Catégorie
            </button>
            <Modal
                title="Créer une nouvelle catégorie"
                open={isModalVisible}
                onOk={handleOk}
                onCancel={handleCancel}
                okText="Créer"
                cancelText="Annuler"
                okButtonProps={{ className: 'bg-orange-500 hover:bg-orange-600 border-none' }}
            >
                <Form form={form} layout="vertical" name="category_form">
                    <Form.Item
                        name="name"
                        label="Nom de la catégorie"
                        rules={[{ required: true, message: 'Veuillez entrer le nom de la catégorie' }]}
                    >
                        <Input placeholder="Entrez le nom de la catégorie" />
                    </Form.Item>
           
                </Form>
            </Modal>
        </>
    );
};

export default CategoryModal;