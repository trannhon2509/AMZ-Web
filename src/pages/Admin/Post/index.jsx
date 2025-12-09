/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react'
import { db } from '@/lib/firebase'
import { message, Modal, Form, Select, Popconfirm, Button, Table } from 'antd' 
import 'react-quill/dist/quill.snow.css'
import PostForm from './PostForm'
import { collection, deleteDoc, doc, getDocs, query, updateDoc } from 'firebase/firestore'


const postTypeOptions = [
  { label: 'Bài viết chung', value: 'postService' },
  { label: 'Sản phẩm', value: 'productPosts' },
]

function PostManagement() {
  const [dataSource, setDataSource] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalContent, setModalContent] = useState('')
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editRecord, setEditRecord] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('') 
  const [editForm] = Form.useForm() 
  const [collectionName, setCollectionName] = useState('postService')
  const [formType, setFormType] = useState('Add')

  const columns = [
    {
      title: 'Tiêu đề',
      dataIndex: 'title',
      enableSort: true,
      enableFilter: true,
      filterType: 'text',
      showSorterTooltip: false,
    },
    {
      title: 'Ngày đăng',
      dataIndex: 'date',
      align: 'center',
      enableSort: true,
      enableFilter: true,
      filterType: 'dateRange',
      showSorterTooltip: false,
    },
    {
      title: 'Sửa/Xoá',
      key: 'action',
      align: 'center',
      showSorterTooltip: false,
      render: (text, record) => (
        <div style={{ display: "flex", gap: "5px", justifyContent: "center" }}>
          <Button type="default" size="small" onClick={() => { setFormType('Update'); handleEdit(record, 'Update'); }}>Sửa</Button>
          <Popconfirm
            title="Bạn chắc chắn muốn xóa?"
            onConfirm={() => handleDelete(record)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button type="primary" danger size="small">Xóa</Button>
          </Popconfirm>
        </div>
      ),
    },
  ]

  const fetchData = async () => {
    setLoading(true)
    const colRef = collection(db, collectionName);
    const q = query(colRef);
    const snapshot = await getDocs(q);
    const result = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    setDataSource(result);
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName])


  const handleDelete = (record) => {
    try {
      const docRef = doc(db, collectionName, record.id);
      deleteDoc(docRef);
      message.success('🗑️ Đã xoá bài viết');
      fetchData()
    } catch (error) {
      console.error('❌ Lỗi khi xoá:', error);
      message.error('Xoá thất bại');
    }
  }

  const handleEdit = (record = {}, type = "Add") => {
    setEditRecord(record || '')
    setEditTitle(record.title || '')
    setEditContent(record.content || '') 
    setEditModalOpen(true)
    setFormType(type)
    editForm.setFieldsValue({ title: record.title, content: record.content || '' })
    fetchData()
  }


  const handleSaveEdit = async () => {
    try {
      const values = await editForm.validateFields()
      const docRef = doc(db, collectionName, editRecord.id)
      await updateDoc(docRef, { title: values.title.trim(), content: values.content })
      setEditModalOpen(false)
      setEditRecord(null)
      setEditTitle('')
      setEditContent('')
      fetchData()
    } catch {
      message.warning('Tiêu đề không được để trống!')
    }
  }

  const handleCloseEditModal = () => {
    setEditModalOpen(false)
    setEditRecord(null)
    setEditTitle('')
    setEditContent('') 
    editForm.resetFields()
  }

  const handleFinishPostForm = () => {
    setEditModalOpen(false)
    fetchData()
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setModalContent('')
  }

  return (
    <div>
      <div className='mb-4'>
        <label style={{ fontWeight: 500, marginRight: 10, }}>Chọn loại bài viết:</label>
        <Select
          options={postTypeOptions}
          value={collectionName}
          onChange={
            val => {
              setCollectionName(val)
            }
          }
          style={{ width: 300, marginTop: 8 }}
        />
      </div>
      <div className="flex gap-2 mb-5 items-center justify-between">
        <div />
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Button type="primary" onClick={() => handleEdit('', 'Add')}>Thêm bài viết</Button>
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={dataSource}
        rowKey={(record) => record.id}
        pagination={{ pageSize: 10 }}
        loading={loading}
      />

      <Modal
        title="Nội dung bài viết"
        open={modalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={800}
      >
        <div style={{ minHeight: 200 }}>
          <div dangerouslySetInnerHTML={{ __html: modalContent }} />
        </div>
      </Modal>

      <Modal
        title=""
        open={editModalOpen}
        onCancel={handleCloseEditModal}
        footer={null}
        destroyOnHidden
        width={800}
      >
        <PostForm initialValues={editRecord} type={formType} collectionOrigin={collectionName} onFinish={handleFinishPostForm}>

        </PostForm>
   
      </Modal>
    </div>
  )
}

export default PostManagement